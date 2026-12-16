/**
 * Shared facts about East Gate used across the public pages.
 * Change them here and every page picks them up.
 */
export const CHURCH = {
  name: 'East Gate',
  legalName: 'East Gate Kingdom Fellowship',
  tagline: 'Real. Different. Church',
  serviceDay: 'Sunday',
  serviceTimeLabel: '10 AM',
  // 24h local time in America/New_York, used for the calendar file
  serviceStart: { hour: 10, minute: 0 },
  serviceLengthMinutes: 120,
  timeZone: 'America/New_York',
  street: '605 Wells Road',
  city: 'Orange Park',
  state: 'FL',
  zip: '32073',
  email: 'admin@eastgatejax.com',
  mapsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=605+Wells+Rd%2C+Orange+Park%2C+FL+32073',
  /**
   * A recorded Sunday gathering for "Watch a service".
   * Leave as null to hide the button until a link is chosen.
   */
  serviceVideoUrl: null as string | null,
} as const;

export const fullAddress = `${CHURCH.street}, ${CHURCH.city}, ${CHURCH.state} ${CHURCH.zip}`;
