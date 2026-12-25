/**
 * Security Rules Verification Spec for TRONI Tourisme & Voyage
 * Documents the Dirty Dozen test assertions matching security_spec.md.
 * Run against the Firebase Local Emulator Suite when testing rules locally:
 *   firebase emulators:exec --only firestore "npx vitest run firestore.rules.test.ts"
 */

export const DIRTY_DOZEN_ASSERTIONS = [
  { id: 1, name: 'Shadow Field Injection on Booking Create', collection: 'bookings', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Pre-Confirmed Booking Status Spoofing', collection: 'bookings', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Client Timestamp Forgery', collection: 'bookings', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Unverified Admin Email Spoof', collection: 'bookings', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Public PII Read Attempt', collection: 'bookings', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Unpublished Destination Leak', collection: 'destinations', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Self-Role Escalation', collection: 'admins', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'ID Poisoning Attack (>128 chars)', collection: 'bookings', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Denial-of-Wallet Oversized String', collection: 'messages', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Traveler Count Range Bypass', collection: 'bookings', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Unbounded Array Injection (>6 items)', collection: 'destinations', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Immutable createdAt Mutation', collection: 'packages', expected: 'PERMISSION_DENIED' },
] as const;
