/**
 * Validation constants synchronized with firebase-blueprint.json and firestore.rules.
 */
export const BLUEPRINT_LIMITS = {
  idMax: 128,
  nameMin: 2,
  nameMax: 120,
  emailMin: 5,
  emailMax: 160,
  phoneMin: 7,
  phoneMax: 24,
  serviceIdMax: 64,
  doctorIdMax: 64,
  timeSlotMin: 4,
  timeSlotMax: 20,
  messageAppointmentMax: 1000,
  messageInquiryMin: 10,
  messageInquiryMax: 2000,
  subjectMin: 2,
  subjectMax: 120,
} as const;

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const DATE_PATTERN = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
export const ID_PATTERN = /^[a-zA-Z0-9_\-]+$/;

export const BOOTSTRAPPED_ADMIN_EMAIL = 'dineshkumar1032007dk@gmail.com';

export function buildSlotId(
  doctorId: string,
  date: string,
  timeSlot: string,
): string {
  const safeSlot = timeSlot.trim().replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `${doctorId}__${date}__${safeSlot}`.slice(0, BLUEPRINT_LIMITS.idMax);
}

export function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}
