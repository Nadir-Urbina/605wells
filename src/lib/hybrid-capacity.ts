// In-person seating for hybrid events. The event's registrationLimit is the
// room capacity; online attendance is unlimited.
//
// Registrations with no attendanceType were made while an event was still
// in-person only (before it was switched to hybrid), so they hold a seat too.

/** GROQ filter for registrations that hold an in-person seat */
export const IN_PERSON_SEAT_FILTER =
  'status != "cancelled" && (attendanceType == "in-person" || !defined(attendanceType))';

export function isInPersonRegistration(registration: { attendanceType?: string }) {
  return registration.attendanceType !== 'online';
}

/** When the first session starts; in-person seats stop selling from then on. */
export function getEventStart(event: { eventSchedule?: { startTime?: string }[] }) {
  const starts = (event.eventSchedule ?? [])
    .map((session) => (session.startTime ? new Date(session.startTime).getTime() : NaN))
    .filter((time) => !Number.isNaN(time));
  return starts.length ? new Date(Math.min(...starts)) : null;
}

/** When the last session ends; hybrid events sell online access until then. */
export function getEventEnd(event: { eventSchedule?: { endTime?: string }[] }) {
  const ends = (event.eventSchedule ?? [])
    .map((session) => (session.endTime ? new Date(session.endTime).getTime() : NaN))
    .filter((time) => !Number.isNaN(time));
  return ends.length ? new Date(Math.max(...ends)) : null;
}

export function getInPersonAvailability(event: {
  registrationLimit?: number;
  inPersonRegistrationClosed?: boolean;
  inPersonRegistrationCount?: number;
  eventSchedule?: { startTime?: string }[];
}) {
  const taken = event.inPersonRegistrationCount ?? 0;
  const limit = event.registrationLimit || null;
  const remaining = limit === null ? null : Math.max(0, limit - taken);
  const start = getEventStart(event);
  // Online registration stays open during a hybrid event, but in-person closes
  // once it is underway.
  const hasStarted = start !== null && new Date() > start;
  const isFull = !!event.inPersonRegistrationClosed || remaining === 0 || hasStarted;

  return { taken, limit, remaining, isFull, hasStarted };
}
