/**
 * Security Rules Verification Suite (Dirty Dozen Adversarial Scenarios)
 * Documents and verifies expected PERMISSION_DENIED vs ALLOWED outcomes
 * against DRAFT_firestore.rules and firestore.rules.
 */

export interface SecurityTestCase {
  id: string;
  title: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid?: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'ALLOW' | 'PERMISSION_DENIED';
  enforcedBy: string;
}

export const dirtyDozenCases: SecurityTestCase[] = [
  {
    id: 'DD-01',
    title: 'Identity spoofing on listing create by non-admin',
    operation: 'create',
    path: '/listings/fake_1',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: { ownerId: 'docteur_uid', category: 'supplier', name: 'Spoofed' },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isAdmin() && incoming().ownerId == request.auth.uid',
  },
  {
    id: 'DD-02',
    title: 'Unverified admin email spoof on ad creation',
    operation: 'create',
    path: '/ads/ad_spoof',
    auth: { uid: 'spoof_uid', email: 'docteur.bencherki@gmail.com', email_verified: false },
    payload: { titleFr: 'Promo', advertiserName: 'Fake', active: true },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isVerifiedUser() requires request.auth.token.email_verified == true',
  },
  {
    id: 'DD-03',
    title: 'Shadow update / ghost field injection',
    operation: 'update',
    path: '/listings/sup_1',
    auth: { uid: 'admin_uid', email: 'docteur.bencherki@gmail.com', email_verified: true },
    payload: { isSuperUser: true },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isValidListing() keys().hasOnly(...) and affectedKeys().hasOnly(...)',
  },
  {
    id: 'DD-04',
    title: 'Unfiltered draft listing scraping',
    operation: 'list',
    path: '/listings',
    auth: null,
    expected: 'PERMISSION_DENIED',
    enforcedBy: "allow list: if resource.data.status == 'published' || isAdmin()",
  },
  {
    id: 'DD-05',
    title: 'Inactive ad campaign scraping',
    operation: 'list',
    path: '/ads',
    auth: null,
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'allow list: if resource.data.active == true || isAdmin()',
  },
  {
    id: 'DD-06',
    title: 'Submission status shortcutting to approved',
    operation: 'create',
    path: '/submissions/sub_1',
    auth: null,
    payload: { businessName: 'Test', status: 'approved' },
    expected: 'PERMISSION_DENIED',
    enforcedBy: "incoming().status == 'pending'",
  },
  {
    id: 'DD-07',
    title: 'Submission PII leak by non-admin user',
    operation: 'list',
    path: '/submissions',
    auth: { uid: 'user_2', email: 'dentist@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'allow get, list: if isAdmin()',
  },
  {
    id: 'DD-08',
    title: 'Analytics payload poisoning with invalid eventType',
    operation: 'create',
    path: '/analytics_events/ev_1',
    auth: null,
    payload: { eventType: 'sql_drop', targetId: 'x' },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isValidAnalyticsEvent() eventType allowlist',
  },
  {
    id: 'DD-09',
    title: 'Analytics exfiltration by non-admin',
    operation: 'list',
    path: '/analytics_events',
    auth: { uid: 'user_2', email: 'dentist@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'allow get, list: if isAdmin()',
  },
  {
    id: 'DD-10',
    title: 'Path variable ID poisoning',
    operation: 'create',
    path: '/listings/bad..id$$$',
    auth: { uid: 'admin_uid', email: 'docteur.bencherki@gmail.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
    enforcedBy: "isValidId(listingId) regex '^[a-zA-Z0-9_\\\\-]+$'",
  },
  {
    id: 'DD-11',
    title: 'Client timestamp forgery on listing creation',
    operation: 'create',
    path: '/listings/sup_2',
    auth: { uid: 'admin_uid', email: 'docteur.bencherki@gmail.com', email_verified: true },
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'incoming().createdAt == request.time',
  },
  {
    id: 'DD-12',
    title: 'Self-admin privilege escalation',
    operation: 'create',
    path: '/admins/attacker_uid',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: { uid: 'attacker_uid', role: 'super_admin' },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'allow create: if isBootstrappedAdmin()',
  },
];
