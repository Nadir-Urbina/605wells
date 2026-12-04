import { NextRequest, NextResponse } from 'next/server';
import { client, writeClient, eventQueries, type SanityEvent, type SanityEventRegistration, type EventSession } from '@/lib/sanity';
import { sendOnlineEventRegistrationConfirmation } from '@/lib/resend';
import { validatePromoCode, applyPromoDiscount } from '@/lib/promo-codes';
import { isGatekeepersOnlineEvent, sendGatekeepersOnlineAccessEmail, markGatekeepersEmailSent } from '@/lib/gatekeepers-email';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const { eventId, attendeeInfo, attendanceType, promoCode } = await request.json();

    // Validate required fields
    if (!eventId || !attendeeInfo || attendanceType !== 'online') {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate attendee info
    if (!attendeeInfo.firstName || !attendeeInfo.lastName || !attendeeInfo.email) {
      return NextResponse.json(
        { error: 'Attendee first name, last name, and email are required' },
        { status: 400 }
      );
    }

    // Fetch event details from Sanity
    const event: SanityEvent = await client.fetch(eventQueries.eventBySlug, { slug: eventId });
    
    if (!event) {
      return NextResponse.json(
        { error: 'Event not found' },
        { status: 404 }
      );
    }

    // Validate event is a hybrid event
    if (event.registrationType !== 'hybrid') {
      return NextResponse.json(
        { error: 'Event does not support hybrid registration' },
        { status: 400 }
      );
    }

    // Check if registration is closed
    if (event.registrationClosed) {
      return NextResponse.json(
        { error: 'Registration is closed for this event' },
        { status: 400 }
      );
    }

    // This endpoint only handles free online registrations. The price is
    // recomputed here from Sanity; a paid event is only free with a valid
    // 100%-off promo code. Paid online registrations use /api/events/register-hybrid.
    const originalPrice = event.onlinePrice || 0;
    let finalPrice = originalPrice;
    let promoCodeApplied: string | undefined;
    let promoCodeDiscount = 0;

    if (originalPrice > 0 && promoCode) {
      const promoResult = await validatePromoCode(promoCode, event._id);
      if (promoResult.valid) {
        promoCodeDiscount = promoResult.discountPercent!;
        finalPrice = applyPromoDiscount(originalPrice, promoCodeDiscount).finalPrice;
        promoCodeApplied = promoResult.code;
      }
    }

    if (finalPrice > 0) {
      return NextResponse.json(
        { error: 'Paid online registrations should use the payment flow. This endpoint is for free registrations only.' },
        { status: 400 }
      );
    }

    // Check registration deadline
    if (event.registrationDeadline) {
      const deadline = new Date(event.registrationDeadline);
      if (new Date() > deadline) {
        return NextResponse.json(
          { error: 'Registration deadline has passed' },
          { status: 400 }
        );
      }
    }

    // Format event date and time for email (always in Eastern Time)
    let eventDate = 'Date TBD';
    let eventTime = 'Time TBD';

    if (event.eventSchedule && event.eventSchedule.length > 0) {
      const firstSession = event.eventSchedule[0];
      if (firstSession.startTime && firstSession.endTime) {
        const startDate = new Date(firstSession.startTime);
        const endDate = new Date(firstSession.endTime);

        eventDate = startDate.toLocaleDateString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          timeZone: 'America/New_York',
        });

        eventTime = `${startDate.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
          timeZone: 'America/New_York',
        })} - ${endDate.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
          timeZone: 'America/New_York',
        })} EST`;
      }
    }

    // Format the full event schedule for email (always in Eastern Time)
    const formattedEventSchedule = event.eventSchedule?.map((session: EventSession) => {
      const sessionStartDate = new Date(session.startTime);
      const sessionEndDate = new Date(session.endTime);

      return {
        sessionTitle: session.sessionTitle,
        date: sessionStartDate.toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
          year: 'numeric',
          timeZone: 'America/New_York',
        }),
        time: `${sessionStartDate.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
          timeZone: 'America/New_York',
        })} - ${sessionEndDate.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
          timeZone: 'America/New_York',
        })} EST`,
        startTime: session.startTime,
        endTime: session.endTime,
      };
    });

    // Someone who registers again (a retry after an error, or staff re-checking
    // access) gets their existing link back instead of a duplicate registration.
    // Read without the CDN so a registration made seconds ago is found.
    const existingAccess: { accessToken: string; registrationId?: string } | null = await writeClient.fetch(
      `*[_type == "livestreamAccess"
        && event._ref == $eventId
        && lower(attendeeEmail) == lower($email)
        && isActive == true
        && eventRegistration->status != "cancelled"][0] {
        accessToken,
        "registrationId": eventRegistration._ref
      }`,
      { eventId: event._id, email: attendeeInfo.email }
    );

    // Generate unique access token for livestream
    const accessToken = existingAccess?.accessToken ?? crypto.randomBytes(32).toString('hex');
    const registrationId = existingAccess?.registrationId ?? crypto.randomUUID();

    // Create registration record in Sanity
    const registrationData: SanityEventRegistration & { _id: string } = {
      _id: registrationId,
      _type: 'eventRegistration',
      event: {
        _type: 'reference',
        _ref: event._id,
      },
      attendee: {
        firstName: attendeeInfo.firstName,
        lastName: attendeeInfo.lastName,
        email: attendeeInfo.email,
        phone: attendeeInfo.phone || undefined,
      },
      attendanceType: 'online',
      // Free events need no payment info. A paid event made free by a promo
      // code records the code so its usage limit can be counted.
      ...(promoCodeApplied && {
        payment: {
          stripePaymentIntentId: 'promo-' + Date.now(), // No Stripe charge for a fully discounted registration
          amount: 0,
          originalPrice,
          discountApplied: true,
          discountAmount: originalPrice,
          promoCode: promoCodeApplied,
          paymentMethod: 'free',
          status: 'completed',
        }
      }),
      registrationDate: new Date().toISOString(),
      status: 'confirmed',
      emailsSent: [{
        type: 'confirmation',
        sentAt: new Date().toISOString(),
        subject: `Online Registration Confirmed - ${event.title}`,
      }],
    };

    const savedRegistration = { _id: registrationId };

    if (existingAccess) {
      console.log('ℹ️ Already registered online, resending existing access:', registrationId);
    } else {
      const livestreamAccess = {
        _type: 'livestreamAccess',
        event: {
          _type: 'reference',
          _ref: event._id,
        },
        eventRegistration: {
          _type: 'reference',
          _ref: registrationId,
        },
        accessToken,
        attendeeEmail: attendeeInfo.email,
        attendeeName: `${attendeeInfo.firstName} ${attendeeInfo.lastName}`,
        isActive: true,
        createdAt: new Date().toISOString(),
        accessCount: 0,
      };

      // Save the registration and its access record together, so a failure
      // never leaves a confirmed registration without a livestream link.
      await writeClient
        .transaction()
        .create(registrationData)
        .create(livestreamAccess)
        .commit();
      console.log('✅ Online registration and livestream access saved to Sanity:', registrationId);
    }

    // Send confirmation email with livestream access. Gatekeepers streams on
    // Vimeo, so it gets its own access email (link + password) instead.
    try {
      if (isGatekeepersOnlineEvent(event.slug.current)) {
        await sendGatekeepersOnlineAccessEmail({ email: attendeeInfo.email, firstName: attendeeInfo.firstName });
        await markGatekeepersEmailSent(savedRegistration._id);
      } else {
        await sendOnlineEventRegistrationConfirmation({
          email: attendeeInfo.email,
          firstName: attendeeInfo.firstName,
          lastName: attendeeInfo.lastName,
          eventTitle: event.title,
          eventDate,
          eventTime,
          eventSchedule: formattedEventSchedule,
          eventLocation: event.location?.name,
          eventAddress: event.location?.address,
          registrationInstructions: event.registrationInstructions,
          accessToken,
          livestreamUrl: `${process.env.NEXT_PUBLIC_BASE_URL || 'https://www.eastgatejax.com'}/livestream/${event.slug.current}?token=${accessToken}`,
          finalPrice,
          originalPrice,
          discountApplied: Boolean(promoCodeApplied),
          promoCode: promoCodeApplied,
          promoCodeDiscount,
        });
      }
      
      console.log('✅ Online event registration confirmation email sent to:', attendeeInfo.email);
    } catch (emailError) {
      console.error('❌ Failed to send online registration confirmation email:', emailError);
      // Don't throw error - registration succeeded, email failure shouldn't break the flow
    }

    return NextResponse.json({
      success: true,
      registrationId: savedRegistration._id,
      accessToken,
      livestreamUrl: `/livestream/${event.slug.current}?token=${accessToken}`,
      message: 'Online registration successful! Check your email for livestream access details.',
    });

  } catch (error) {
    console.error('Error processing online hybrid registration:', error);
    
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }
    
    return NextResponse.json(
      { 
        error: 'Error processing online registration',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
