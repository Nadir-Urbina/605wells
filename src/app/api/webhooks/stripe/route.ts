import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { sendKingdomBuilderWelcomeEmail, sendOneTimeDonorThankYou, sendEventRegistrationConfirmation, sendOnlineEventRegistrationConfirmation } from '@/lib/resend';
import { isGatekeepersOnlineEvent, sendGatekeepersOnlineAccessEmail, markGatekeepersEmailSent } from '@/lib/gatekeepers-email';
import { createEventRegistration, type SanityEventRegistration, type SanityLivestreamAccess, client, writeClient, eventQueries } from '@/lib/sanity';
import crypto from 'crypto';
import { KINGDOM_BUILDERS_MONTHLY_DESCRIPTION } from '@/lib/kingdom-builders';
import { markStoreOrderPaid } from '@/lib/store-orders';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20' as Stripe.LatestApiVersion,
});

const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get('stripe-signature')!;

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, signature, endpointSecret);
    } catch (err) {
      console.error('Webhook signature verification failed:', err);
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    console.log('Received webhook event:', event.type);

    // Handle different event types
    switch (event.type) {
      case 'invoice.payment_succeeded':
        await handlePaymentSucceeded(event.data.object as Stripe.Invoice & { 
          subscription?: string;
          amount_paid?: number;
        });
        break;

      case 'invoice.payment_failed':
        await handlePaymentFailed(event.data.object as Stripe.Invoice & { 
          subscription?: string;
          hosted_invoice_url?: string | null;
          amount_due?: number;
        });
        break;

      case 'customer.subscription.created':
        await handleSubscriptionCreated(event.data.object as Stripe.Subscription);
        break;

      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
        break;

      case 'customer.subscription.deleted':
        await handleSubscriptionCancelled(event.data.object as Stripe.Subscription);
        break;

      case 'payment_intent.succeeded':
        await handleOneTimePaymentSucceeded(event.data.object as Stripe.PaymentIntent);
        break;

      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        // Store orders let errors through so Stripe retries the webhook
        if (session.metadata?.type === 'store_order') {
          await markStoreOrderPaid(session);
        } else {
          await handleCheckoutSessionCompleted(session);
        }
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}

async function handlePaymentSucceeded(invoice: Stripe.Invoice & {
  subscription?: string;
  amount_paid?: number;
  payment_intent?: string;
}) {
  console.log('Payment succeeded for invoice:', invoice.id);

  if (invoice.subscription) {
    // This is a subscription payment
    const subscription = await stripe.subscriptions.retrieve(invoice.subscription as string);
    const customer = await stripe.customers.retrieve(subscription.customer as string) as Stripe.Customer;

    console.log('Monthly donation payment succeeded for:', customer.email);

    // Stripe labels subscription payments "Subscription creation/update" by default.
    // Give Kingdom Builder charges a clear description for finance. The metadata
    // check matches both the old ('605Wells Kingdom Builder') and new project names.
    if (subscription.metadata?.project?.includes('Kingdom Builder') && invoice.payment_intent) {
      try {
        const paymentIntent = await stripe.paymentIntents.update(invoice.payment_intent, {
          description: KINGDOM_BUILDERS_MONTHLY_DESCRIPTION,
        });
        // The charge keeps the description it was created with, so update it too
        if (paymentIntent.latest_charge) {
          await stripe.charges.update(paymentIntent.latest_charge as string, {
            description: KINGDOM_BUILDERS_MONTHLY_DESCRIPTION,
          });
        }
      } catch (descriptionError) {
        // Labeling is cosmetic; never fail the webhook over it
        console.error('⚠️ Failed to set Kingdom Builder charge description:', descriptionError);
      }
    }

    // Here you would:
    // 1. Update your database with the successful payment
    // 2. Send a thank you email
    // 3. Update any analytics/reporting

    await sendThankYouEmail({
      email: customer.email!,
      name: customer.name!,
      amount: (invoice.amount_paid || 0) / 100,
      type: 'monthly',
      subscriptionId: subscription.id,
      paymentIntentId: invoice.payment_intent as string | undefined,
    });
  }
}

async function handlePaymentFailed(invoice: Stripe.Invoice & { 
  subscription?: string;
  hosted_invoice_url?: string | null;
  amount_due?: number;
}) {
  console.log('Payment failed for invoice:', invoice.id);
  
  if (invoice.subscription) {
    const subscription = await stripe.subscriptions.retrieve(invoice.subscription as string);
    const customer = await stripe.customers.retrieve(subscription.customer as string) as Stripe.Customer;
    
    console.log('Monthly donation payment failed for:', customer.email);
    
    // Here you would:
    // 1. Log the failed payment
    // 2. Send a payment failed notification
    // 3. Implement retry logic if needed
    
    await sendPaymentFailedEmail({
      email: customer.email!,
      name: customer.name!,
      amount: (invoice.amount_due || 0) / 100,
      invoiceUrl: invoice.hosted_invoice_url || '',
    });
  }
}

async function handleSubscriptionCreated(subscription: Stripe.Subscription) {
  console.log('New subscription created:', subscription.id);
  
  const customer = await stripe.customers.retrieve(subscription.customer as string) as Stripe.Customer;
  
  // Here you would:
  // 1. Store subscription details in your database
  // 2. Send welcome email with Kingdom Builder benefits
  // 3. Add to any CRM/email lists
  
  console.log('New Kingdom Builder:', customer.email);
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  console.log('Subscription updated:', subscription.id);
  
  // Handle subscription changes (amount updates, paused, etc.)
  // Update your database accordingly
}

async function handleSubscriptionCancelled(subscription: Stripe.Subscription) {
  console.log('Subscription cancelled:', subscription.id);
  
  const customer = await stripe.customers.retrieve(subscription.customer as string) as Stripe.Customer;
  
  // Here you would:
  // 1. Update subscription status in your database
  // 2. Send cancellation confirmation
  // 3. Remove Kingdom Builder benefits
  
  console.log('Kingdom Builder cancelled:', customer.email);
}

async function handleOneTimePaymentSucceeded(paymentIntent: Stripe.PaymentIntent) {
  console.log('One-time payment succeeded:', paymentIntent.id);

  try {
    // Check if this payment intent is associated with an invoice/subscription
    // If it is, skip sending one-time email - the subscription handler will send Kingdom Builder email
    const paymentIntentWithInvoice = paymentIntent as Stripe.PaymentIntent & { invoice?: string | Stripe.Invoice };
    if (paymentIntentWithInvoice.invoice) {
      console.log('Payment intent is part of a subscription invoice, skipping one-time donor email');
      return;
    }

    // Store orders are handled by checkout.session.completed; without this
    // they would fall through to the donation thank-you below
    if (paymentIntent.metadata.type === 'store_order') {
      return;
    }

    // Check if this is an event registration
    if (paymentIntent.metadata.type === 'event_registration') {
      await handleEventRegistrationSuccess(paymentIntent);
      return;
    }

    // Check if this is a ministry session booking
    if (paymentIntent.metadata.ministryTypeId) {
      await handleMinistrySessionBookingSuccess(paymentIntent);
      return;
    }

    // Check if this is a past event purchase
    if (paymentIntent.metadata.type === 'past_event_purchase') {
      await handlePastEventPurchaseFromPaymentIntent(paymentIntent);
      return;
    }

    // Handle regular donation
    // Get email from receipt_email or customer email
    let email = paymentIntent.receipt_email;
    let customerName = paymentIntent.metadata.customerName || 'Friend';

    // If no receipt_email, try to get from customer
    if (!email && paymentIntent.customer) {
      const customer = await stripe.customers.retrieve(paymentIntent.customer as string) as Stripe.Customer;
      email = customer.email;
      customerName = customer.name || customerName;
    }

    // Get email from metadata as backup
    if (!email) {
      email = paymentIntent.metadata.customerEmail;
    }

    if (email) {
      console.log('Sending one-time donation thank you email to:', email);

      await sendThankYouEmail({
        email: email,
        name: customerName,
        amount: paymentIntent.amount / 100,
        type: 'one-time',
        paymentIntentId: paymentIntent.id,
      });
    } else {
      console.warn('No email found for one-time donation:', paymentIntent.id);
    }
  } catch (error) {
    console.error('Error handling one-time payment success:', error);
  }
}

// Removed unused interfaces - using event data directly from Sanity

async function handleMinistrySessionBookingSuccess(paymentIntent: Stripe.PaymentIntent) {
  console.log('Ministry session booking payment succeeded:', paymentIntent.id);

  try {
    const metadata = paymentIntent.metadata;
    const {
      ministryTypeId,
      ministryTypeTitle,
      teamMemberId,
      scheduledDate,
      scheduledTime,
      attendeeFirstName,
      attendeeLastName,
      attendeeEmail,
      attendeePhone,
      duration,
    } = metadata;

    if (!ministryTypeId || !teamMemberId || !scheduledDate || !scheduledTime || !attendeeEmail) {
      console.error('Missing required metadata for ministry session booking:', paymentIntent.id);
      return;
    }

    // Fetch team member details from Sanity
    let teamMemberName = 'Team Member';
    let teamMemberEmail: string | null = null;
    let teamMemberFirstName = 'Team Member';
    try {
      const teamMember = await client.fetch(
        `*[_type == "teamMember" && _id == $teamMemberId][0] {
          firstName,
          lastName,
          email
        }`,
        { teamMemberId }
      );
      if (teamMember) {
        teamMemberFirstName = teamMember.firstName;
        teamMemberName = `${teamMember.firstName} ${teamMember.lastName}`;
        teamMemberEmail = teamMember.email || null;
      }
    } catch (sanityError) {
      console.error('⚠️ Failed to fetch team member details from Sanity:', sanityError);
      // Continue with default name
    }

    // Import Firestore utilities (using admin SDK for server-side operations)
    const { createBooking, bookTimeSlot } = await import('@/lib/firestore-admin');

    // Create booking in Firestore
    const bookingData = {
      ministryType: ministryTypeId,
      ministryTypeTitle: ministryTypeTitle || 'Ministry Session',
      teamMemberId,
      teamMemberName,
      attendeeInfo: {
        firstName: attendeeFirstName,
        lastName: attendeeLastName,
        email: attendeeEmail,
        phone: attendeePhone || undefined,
      },
      scheduledDate,
      scheduledTime,
      duration: parseInt(duration),
      status: 'scheduled' as const,
      attendanceType: 'paid' as const,
      payment: {
        stripePaymentIntentId: paymentIntent.id,
        amount: paymentIntent.amount / 100,
        status: 'completed' as const,
      },
      rescheduleCount: 0,
      rescheduleHistory: [],
    };

    const bookingId = await createBooking(bookingData);
    console.log('✅ Ministry session booking created in Firestore:', bookingId);

    // Update availability slot to mark as booked
    try {
      await bookTimeSlot(teamMemberId, scheduledDate, scheduledTime, bookingId);
      console.log('✅ Availability slot marked as booked');
    } catch (availabilityError) {
      console.error('⚠️ Failed to update availability slot:', availabilityError);
      // Don't fail the entire process if availability update fails
    }

    // Create Daily.co video meeting room
    let dailyMeetingData = null;
    try {
      const { createDailyRoom, createMeetingToken, formatMeetingForFirestore } = await import('@/lib/daily');

      // Parse scheduled date and time to create startTime Date object
      const [year, month, day] = scheduledDate.split('-').map(Number);
      const [time, period] = scheduledTime.split(' ');
      const [hours, minutes] = time.split(':').map(Number);
      let hour24 = hours;
      if (period === 'PM' && hours !== 12) hour24 += 12;
      if (period === 'AM' && hours === 12) hour24 = 0;

      const startTime = new Date(year, month - 1, day, hour24, minutes);

      const dailyRoom = await createDailyRoom({
        sessionName: `${ministryTypeTitle} - ${teamMemberName} & ${attendeeFirstName} ${attendeeLastName}`,
        startTime,
        duration: parseInt(duration),
        attendeeName: `${attendeeFirstName} ${attendeeLastName}`,
        teamMemberName,
      });

      // The room is private, so the team member needs an owner token to get in
      // and admit the attendee from the lobby. Match the room's own expiry, with
      // the same fallback the room uses in case Daily omits it from the response.
      const tokenExpiry =
        dailyRoom.config.exp ??
        Math.floor(startTime.getTime() / 1000) + (parseInt(duration) + 1440) * 60;

      const ownerToken = await createMeetingToken({
        roomName: dailyRoom.name,
        userName: teamMemberName,
        isOwner: true,
        expiresAt: tokenExpiry,
      });

      dailyMeetingData = formatMeetingForFirestore(dailyRoom, ownerToken);
      console.log('✅ Daily.co meeting room created:', dailyRoom.url);

      // Update booking with meeting information
      const { updateBooking } = await import('@/lib/firestore-admin');
      await updateBooking(bookingId, {
        videoMeeting: dailyMeetingData,
      });
      console.log('✅ Booking updated with Daily.co meeting details');
    } catch (dailyError) {
      console.error('⚠️ Failed to create Daily.co meeting:', dailyError);
      // Don't fail the entire process if Daily.co fails
    }

    // Send confirmation email with booking details and Daily.co meeting link
    if (dailyMeetingData?.joinUrl) {
      try {
        const { sendMinistrySessionConfirmation } = await import('@/lib/resend');

        await sendMinistrySessionConfirmation({
          email: attendeeEmail,
          firstName: attendeeFirstName,
          lastName: attendeeLastName,
          ministryTypeTitle: ministryTypeTitle || 'Ministry Session',
          teamMemberName,
          scheduledDate,
          scheduledTime,
          duration: parseInt(duration),
          amount: paymentIntent.amount / 100,
          meetingLink: dailyMeetingData.joinUrl,
          bookingId,
          intakeFormLink: `${process.env.NEXT_PUBLIC_BASE_URL || 'https://www.eastgatejax.com'}/virtual-hub/intake/${bookingId}`,
        });

        console.log('✅ Confirmation email sent to:', attendeeEmail);
      } catch (emailError) {
        console.error('⚠️ Failed to send confirmation email:', emailError);
        // Don't fail the entire process if email fails
      }

      // Send notification email to the team member
      if (teamMemberEmail) {
        try {
          const { sendTeamMemberBookingNotification } = await import('@/lib/resend');
          const { withMeetingToken } = await import('@/lib/daily');

          await sendTeamMemberBookingNotification({
            teamMemberEmail,
            teamMemberFirstName,
            ministryTypeTitle: ministryTypeTitle || 'Ministry Session',
            attendeeFirstName,
            attendeeLastName,
            attendeeEmail,
            attendeePhone: attendeePhone || undefined,
            scheduledDate,
            scheduledTime,
            duration: parseInt(duration),
            // Team member joins as owner so they can admit the attendee
            meetingLink: withMeetingToken(dailyMeetingData.joinUrl, dailyMeetingData.ownerToken),
            bookingId,
            dashboardLink: `${process.env.NEXT_PUBLIC_BASE_URL || 'https://www.eastgatejax.com'}/team/dashboard`,
          });

          console.log('✅ Team member notification email sent to:', teamMemberEmail);
        } catch (emailError) {
          console.error('⚠️ Failed to send team member notification email:', emailError);
          // Don't fail the entire process if email fails
        }
      }
    }

    console.log('Ministry session booking completed:', {
      bookingId,
      ministryType: ministryTypeTitle,
      teamMember: teamMemberName,
      attendee: `${attendeeFirstName} ${attendeeLastName}`,
      email: attendeeEmail,
      scheduledDate,
      scheduledTime,
      meetingUrl: dailyMeetingData?.joinUrl || 'Not created',
    });
  } catch (error) {
    console.error('Error handling ministry session booking success:', error);
  }
}

async function handleEventRegistrationSuccess(paymentIntent: Stripe.PaymentIntent) {
  console.log('Event registration payment succeeded:', paymentIntent.id);
  
  try {
    const metadata = paymentIntent.metadata;
    
    // Look up the event by slug to get the actual document ID and event details
    let eventDocumentId = '';
    let eventData: { _id: string; title: string; eventSchedule?: { startTime?: string; endTime?: string; sessionTitle?: string }[]; location?: { name?: string; address?: string } } | null = null;
    try {
      // Standard route stores slug in metadata.eventSlug; hybrid routes store it in metadata.eventId
      const eventSlug = metadata.eventSlug || metadata.eventId || '';
      const event = await client.fetch(eventQueries.eventBySlug, { slug: eventSlug });
      
      if (!event || !event._id) {
        console.error(`Event not found for slug: ${eventSlug}`);
        return;
      }
      
      eventDocumentId = event._id;
      eventData = event;
      console.log(`✅ Found event: ${event.title} (ID: ${eventDocumentId})`);
    } catch (eventLookupError) {
      console.error('❌ Failed to look up event:', eventLookupError);
      return;
    }
    
    // Extract registration details from metadata and event data
    const attendeeEmail = metadata.attendeeEmail || metadata.customerEmail;
    const attendeeFirstName = metadata.attendeeFirstName || '';
    const attendeeLastName = metadata.attendeeLastName || '';
    const attendeeName = attendeeFirstName && attendeeLastName
      ? `${attendeeFirstName} ${attendeeLastName}`
      : metadata.attendeeName || metadata.customerName || 'Attendee';
    const eventTitle = eventData?.title || metadata.eventTitle || 'Event';
    const finalPrice = parseFloat(metadata.finalPrice || '0');
    const isKingdomBuilder = metadata.isKingdomBuilder === 'true';
    const discountApplied = metadata.discountApplied === 'true';
    
    if (!attendeeEmail) {
      console.error('No attendee email found for event registration:', paymentIntent.id);
      return;
    }

    console.log(`Event registration confirmed: ${attendeeName} for ${eventTitle}`);
    
    // Format event schedule data (always in Eastern Time)
    let eventDate = 'Date TBD';
    let eventTime = 'Time TBD';
    let eventSchedule: Array<{
      sessionTitle?: string;
      date: string;
      time: string;
      startTime: string;
      endTime: string;
    }> = [];

    if (eventData?.eventSchedule && eventData.eventSchedule.length > 0) {
      // Process all sessions
      eventSchedule = eventData.eventSchedule.map((session, index) => {
        if (session.startTime) {
          const startDate = new Date(session.startTime);
          const endDate = new Date(session.endTime!);

          return {
            sessionTitle: session.sessionTitle || `Session ${index + 1}`,
            date: startDate.toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              timeZone: 'America/New_York',
            }),
            time: `${startDate.toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: '2-digit',
              hour12: true,
              timeZone: 'America/New_York',
            })} - ${endDate.toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: '2-digit',
              hour12: true,
              timeZone: 'America/New_York',
            })} EST`,
            startTime: session.startTime,
            endTime: session.endTime!
          };
        }
        return {
          sessionTitle: `Session ${index + 1}`,
          date: 'Date TBD',
          time: 'Time TBD',
          startTime: '',
          endTime: ''
        };
      });

      // For backward compatibility, set first session as primary date/time
      if (eventSchedule.length > 0 && eventSchedule[0].startTime) {
        eventDate = eventSchedule[0].date;
        eventTime = eventSchedule[0].time;
      }
    }

    // Send event registration confirmation email
    try {
      await sendEventRegistrationConfirmation({
        email: attendeeEmail,
        firstName: attendeeFirstName || attendeeName.split(' ')[0] || '',
        lastName: attendeeLastName || attendeeName.split(' ').slice(1).join(' ') || '',
        eventTitle,
        eventDate,
        eventTime,
        eventSchedule,
        eventLocation: eventData?.location?.name || 'Location TBD',
        eventAddress: eventData?.location?.address || '',
        finalPrice,
        originalPrice: parseFloat(metadata.originalPrice || finalPrice.toString()),
        isKingdomBuilder,
        discountApplied,
        transactionId: paymentIntent.id,
        registrationInstructions: metadata.registrationInstructions,
        promoCode: metadata.promoCode || undefined,
        promoCodeDiscount: metadata.promoCodeDiscount ? parseFloat(metadata.promoCodeDiscount) : undefined,
      });
      
      console.log('✅ Event registration confirmation email sent to:', attendeeEmail);
    } catch (emailError) {
      console.error('❌ Failed to send registration confirmation email:', emailError);
      // Don't throw error - payment succeeded, email failure shouldn't break the flow
    }
    
    // Log registration details for debugging
    console.log('Registration completed:', {
      eventTitle,
      attendeeName,
      attendeeEmail,
      finalPrice,
      isKingdomBuilder,
      discountApplied,
      paymentIntentId: paymentIntent.id,
    });

    // Create registration record in Sanity
    try {
      const registrationData: SanityEventRegistration = {
        _type: 'eventRegistration',
        event: {
          _type: 'reference',
          _ref: eventDocumentId,
        },
        attendee: {
          firstName: metadata.attendeeFirstName || attendeeName.split(' ')[0] || '',
          lastName: metadata.attendeeLastName || attendeeName.split(' ').slice(1).join(' ') || '',
          email: attendeeEmail,
          phone: metadata.attendeePhone,
        },
        attendanceType: metadata.attendanceType as 'in-person' | 'online' | undefined,
        customer: metadata.customerEmail !== attendeeEmail ? {
          firstName: metadata.customerFirstName,
          lastName: metadata.customerLastName,
          email: metadata.customerEmail,
          phone: metadata.customerPhone,
          address: metadata.customerAddress,
          city: metadata.customerCity,
          state: metadata.customerState,
          zipCode: metadata.customerZipCode,
        } : undefined,
        payment: {
          stripePaymentIntentId: paymentIntent.id,
          amount: finalPrice,
          originalPrice: parseFloat(metadata.originalPrice || finalPrice.toString()),
          discountApplied,
          discountAmount: discountApplied ? parseFloat(metadata.originalPrice || '0') - finalPrice : 0,
          // Recorded so promo code usage limits can be counted against registrations
          promoCode: metadata.promoCode ? metadata.promoCode.toUpperCase() : undefined,
          paymentMethod: 'card', // All webhook payments are card-based
          status: 'completed',
        },
        registrationDate: new Date().toISOString(),
        status: 'confirmed',
        emailsSent: [{
          type: 'confirmation',
          sentAt: new Date().toISOString(),
          subject: `Registration Confirmation - ${eventTitle}`,
        }],
      };

      const savedRegistration = await createEventRegistration(registrationData);
      console.log('✅ Event registration saved to Sanity');

      // If this is an online registration, create livestream access
      if (metadata.attendanceType === 'online') {
        try {
          const accessToken = crypto.randomBytes(32).toString('hex');
          
          const livestreamAccess: Omit<SanityLivestreamAccess, '_id'> = {
            _type: 'livestreamAccess',
            contentType: 'event',
            event: {
              _type: 'reference',
              _ref: eventDocumentId,
            },
            eventRegistration: {
              _type: 'reference',
              _ref: savedRegistration._id,
            },
            accessType: 'purchased',
            accessToken,
            attendeeEmail,
            attendeeName,
            isActive: true,
            createdAt: new Date().toISOString(),
            lastAccessed: undefined,
            accessCount: 0,
          };

          await writeClient.create(livestreamAccess);
          console.log('✅ Livestream access token created for online registration');

          // Gatekeepers streams on Vimeo: send its access email (link + password)
          // instead of the generic confirmation that points at the site's player.
          if (isGatekeepersOnlineEvent(metadata.eventId)) {
            await sendGatekeepersOnlineAccessEmail({
              email: attendeeEmail,
              firstName: metadata.attendeeFirstName || attendeeName.split(' ')[0] || '',
            });
            await markGatekeepersEmailSent(savedRegistration._id);
            console.log('✅ Gatekeepers online access email sent to:', attendeeEmail);
            return;
          }

          // Send online-specific confirmation email
          await sendOnlineEventRegistrationConfirmation({
            email: attendeeEmail,
            firstName: metadata.attendeeFirstName || attendeeName.split(' ')[0] || '',
            lastName: metadata.attendeeLastName || attendeeName.split(' ').slice(1).join(' ') || '',
            eventTitle,
            eventDate,
            eventTime,
            eventSchedule,
            eventLocation: eventData?.location?.name || 'Location TBD',
            eventAddress: eventData?.location?.address || '',
            registrationInstructions: metadata.registrationInstructions,
            accessToken,
            livestreamUrl: `${process.env.NEXT_PUBLIC_BASE_URL || 'https://www.eastgatejax.com'}/livestream/${metadata.eventId}?token=${accessToken}`,
            finalPrice,
            originalPrice: parseFloat(metadata.originalPrice || finalPrice.toString()),
            discountApplied,
            promoCode: metadata.promoCode || undefined,
            promoCodeDiscount: metadata.promoCodeDiscount ? parseFloat(metadata.promoCodeDiscount) : undefined,
          });
          
          console.log('✅ Online event registration confirmation email sent to:', attendeeEmail);
          return; // Skip regular email since we sent the online-specific one
        } catch (livestreamError) {
          console.error('❌ Failed to create livestream access:', livestreamError);
          // Continue with regular email flow as fallback
        }
      }
      
    } catch (sanityError) {
      console.error('❌ Failed to save registration to Sanity:', sanityError);
      // Don't throw error - payment succeeded, database failure shouldn't break the flow
    }
    
  } catch (error) {
    console.error('Error handling event registration success:', error);
  }
}
  
  // Email helper functions
async function sendThankYouEmail(data: {
  email: string;
  name: string;
  amount: number;
  type: 'monthly' | 'one-time';
  subscriptionId?: string;
  paymentIntentId?: string;
}) {
  console.log(`Sending thank you email to ${data.email} for ${data.type} donation of $${data.amount}`);
  
  try {
    // Parse first name and last name
    const nameParts = data.name.split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    if (data.type === 'monthly' && data.subscriptionId) {
      // Send Kingdom Builder welcome email
      await sendKingdomBuilderWelcomeEmail({
        email: data.email,
        firstName,
        lastName,
        amount: data.amount,
        transactionId: data.paymentIntentId || 'N/A',
        subscriptionId: data.subscriptionId,
      });
      console.log('✅ Kingdom Builder welcome email sent successfully');
    } else {
      // Send one-time donor thank you email
      await sendOneTimeDonorThankYou({
        email: data.email,
        firstName,
        lastName,
        amount: data.amount,
        transactionId: data.paymentIntentId || 'N/A',
      });
      console.log('✅ One-time donor thank you email sent successfully');
    }
  } catch (error) {
    console.error('❌ Failed to send thank you email:', error);
    // Don't throw error - we don't want email failures to break payment processing
  }
}

async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
  console.log('Checkout session completed:', session.id);

  try {
    const metadata = session.metadata;

    if (!metadata) {
      console.log('No metadata found for checkout session');
      return;
    }

    // Handle past event purchase
    if (metadata.type === 'past_event_purchase') {
      await handlePastEventPurchase(session);
      return;
    }

    console.log('Unhandled checkout session type:', metadata.type);
  } catch (error) {
    console.error('Error handling checkout session:', error);
  }
}

async function handlePastEventPurchase(session: Stripe.Checkout.Session) {
  console.log('Past event purchase completed:', session.id);

  try {
    const metadata = session.metadata!;
    const { pastEventId, pastEventSlug, firstName, lastName, email } = metadata;

    if (!pastEventId || !pastEventSlug || !email) {
      console.error('Missing required metadata for past event purchase');
      return;
    }

    // Fetch past event details from Sanity
    const pastEvent = await client.fetch(
      `*[_type == "pastEvent" && _id == $pastEventId][0] {
        _id,
        title,
        slug,
        eventDate,
        duration,
        speakers,
        price
      }`,
      { pastEventId }
    );

    if (!pastEvent) {
      console.error('Past event not found:', pastEventId);
      return;
    }

    // Generate access token
    const accessToken = crypto.randomBytes(32).toString('hex');

    // Create livestream access record
    const accessRecord = {
      _type: 'livestreamAccess' as const,
      contentType: 'pastEvent' as const,
      pastEvent: {
        _type: 'reference' as const,
        _ref: pastEventId,
      },
      accessType: 'purchased' as const,
      accessToken,
      attendeeEmail: email,
      attendeeName: `${firstName} ${lastName}`,
      isActive: true,
      createdAt: new Date().toISOString(),
      accessCount: 0,
    };

    const result = await writeClient.create(accessRecord);
    console.log('✅ Created past event access token:', result._id);

    // Send confirmation email
    try {
      const { sendPastEventAccessConfirmation } = await import('@/lib/resend');

      await sendPastEventAccessConfirmation({
        toEmail: email,
        attendeeName: `${firstName} ${lastName}`,
        pastEventTitle: pastEvent.title,
        pastEventSlug: pastEvent.slug.current,
        accessToken,
        eventDate: pastEvent.eventDate,
        duration: pastEvent.duration,
        speakers: pastEvent.speakers,
        price: pastEvent.price,
      });

      console.log('✅ Past event access confirmation email sent to:', email);
    } catch (emailError) {
      console.error('❌ Failed to send confirmation email:', emailError);
      // Don't fail the request if email fails
    }
  } catch (error) {
    console.error('Error handling past event purchase:', error);
  }
}

async function handlePastEventPurchaseFromPaymentIntent(paymentIntent: Stripe.PaymentIntent) {
  console.log('Past event purchase from PaymentIntent completed:', paymentIntent.id);

  try {
    const metadata = paymentIntent.metadata;
    const { pastEventId, pastEventSlug, firstName, lastName, email } = metadata;

    if (!pastEventId || !pastEventSlug || !email) {
      console.error('Missing required metadata for past event purchase');
      return;
    }

    // Fetch past event details from Sanity
    const pastEvent = await client.fetch(
      `*[_type == "pastEvent" && _id == $pastEventId][0] {
        _id,
        title,
        slug,
        eventDate,
        duration,
        speakers,
        price
      }`,
      { pastEventId }
    );

    if (!pastEvent) {
      console.error('Past event not found:', pastEventId);
      return;
    }

    // Generate access token
    const accessToken = crypto.randomBytes(32).toString('hex');

    // Create livestream access record
    const accessRecord = {
      _type: 'livestreamAccess' as const,
      contentType: 'pastEvent' as const,
      pastEvent: {
        _type: 'reference' as const,
        _ref: pastEventId,
      },
      accessType: 'purchased' as const,
      accessToken,
      attendeeEmail: email,
      attendeeName: `${firstName} ${lastName}`,
      isActive: true,
      createdAt: new Date().toISOString(),
      accessCount: 0,
    };

    const result = await writeClient.create(accessRecord);
    console.log('✅ Created past event access token:', result._id);

    // Send confirmation email
    try {
      const { sendPastEventAccessConfirmation } = await import('@/lib/resend');

      await sendPastEventAccessConfirmation({
        toEmail: email,
        attendeeName: `${firstName} ${lastName}`,
        pastEventTitle: pastEvent.title,
        pastEventSlug: pastEvent.slug.current,
        accessToken,
        eventDate: pastEvent.eventDate,
        duration: pastEvent.duration,
        speakers: pastEvent.speakers,
        price: pastEvent.price,
      });

      console.log('✅ Past event access confirmation email sent to:', email);
    } catch (emailError) {
      console.error('❌ Failed to send confirmation email:', emailError);
      // Don't fail the request if email fails
    }
  } catch (error) {
    console.error('Error handling past event purchase from PaymentIntent:', error);
  }
}

async function sendPaymentFailedEmail(data: {
  email: string;
  name: string;
  amount: number;
  invoiceUrl: string;
}) {
  console.log(`Sending payment failed email to ${data.email}`);

  // TODO: Implement payment failed email template if needed
  // For now, just log the failure
  console.log('Payment failed email placeholder - implement if needed');
} 