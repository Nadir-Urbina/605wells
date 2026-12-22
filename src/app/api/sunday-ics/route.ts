import { NextRequest, NextResponse } from 'next/server';
import { CHURCH } from '@/lib/church';
import { isSunday, nextSundays } from '@/lib/sundays';

// Calendar file for one Sunday gathering at 10 AM Eastern.
// Only the next few Sundays are offered, so anything else is refused.

const VTIMEZONE = [
  'BEGIN:VTIMEZONE',
  'TZID:America/New_York',
  'X-LIC-LOCATION:America/New_York',
  'BEGIN:DAYLIGHT',
  'TZOFFSETFROM:-0500',
  'TZOFFSETTO:-0400',
  'TZNAME:EDT',
  'DTSTART:19700308T020000',
  'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU',
  'END:DAYLIGHT',
  'BEGIN:STANDARD',
  'TZOFFSETFROM:-0400',
  'TZOFFSETTO:-0500',
  'TZNAME:EST',
  'DTSTART:19701101T020000',
  'RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU',
  'END:STANDARD',
  'END:VTIMEZONE',
];

function escapeText(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

function localStamp(isoDate: string, minutesFromMidnight: number): string {
  const h = Math.floor(minutesFromMidnight / 60);
  const m = minutesFromMidnight % 60;
  return `${isoDate.replace(/-/g, '')}T${String(h).padStart(2, '0')}${String(m).padStart(2, '0')}00`;
}

export function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get('date') ?? '';
  // Allow a little slack around midnight and time zones
  const allowed = new Set(nextSundays(8));

  if (!isSunday(date) || !allowed.has(date)) {
    return NextResponse.json({ error: 'Please choose one of the upcoming Sundays.' }, { status: 400 });
  }

  const startMinutes = CHURCH.serviceStart.hour * 60 + CHURCH.serviceStart.minute;
  const endMinutes = startMinutes + CHURCH.serviceLengthMinutes;
  const location = `${CHURCH.street}, ${CHURCH.city}, ${CHURCH.state} ${CHURCH.zip}`;
  const dtstamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//East Gate//Sunday Gathering//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...VTIMEZONE,
    'BEGIN:VEVENT',
    `UID:sunday-${date}@eastgatejax.com`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART;TZID=America/New_York:${localStamp(date, startMinutes)}`,
    `DTEND;TZID=America/New_York:${localStamp(date, endMinutes)}`,
    `SUMMARY:${escapeText('Sunday worship at East Gate')}`,
    `LOCATION:${escapeText(location)}`,
    `DESCRIPTION:${escapeText(
      `Come worship Jesus with us. Look for the gold East Gate sign above the covered entrance.\nDirections: ${CHURCH.mapsUrl}`,
    )}`,
    'URL:https://www.eastgatejax.com/sundays',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return new NextResponse(lines.join('\r\n') + '\r\n', {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `attachment; filename="east-gate-sunday-${date}.ics"`,
      'Cache-Control': 'no-store',
    },
  });
}
