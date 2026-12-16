/** Topics a visitor can pick on the contact form. Keys arrive as ?topic= in the URL. */
export const CONTACT_TOPICS = {
  general: 'General question',
  prayer: 'Prayer request',
  visit: 'Planning a visit',
  'inner-healing': 'Inner Healing & Deliverance',
  'horizon-houses': 'Horizon Houses',
  discipleship: 'Discipleship & training',
} as const;

export type ContactTopic = keyof typeof CONTACT_TOPICS;

export function isContactTopic(value: unknown): value is ContactTopic {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(CONTACT_TOPICS, value);
}
