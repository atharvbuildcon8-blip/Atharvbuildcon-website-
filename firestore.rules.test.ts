/**
 * Firestore Security Rules Specification & Verification Matrix
 * Maps each of the 12 adversarial ("Dirty Dozen") payloads to the exact
 * Firestore rule invariant that enforces PERMISSION_DENIED.
 */

export interface AdversarialTestCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  payload: Record<string, unknown>;
  expectedOutcome: 'PERMISSION_DENIED';
  enforcedBy: string;
}

export const dirtyDozenCases: AdversarialTestCase[] = [
  {
    id: 1,
    name: 'Shadow Field Injection on Enquiry Create',
    collectionPath: 'enquiries/enq_shadow_1',
    operation: 'create',
    payload: {
      customerName: 'Test Buyer',
      phone: '+91 9800000000',
      email: 'buyer@example.com',
      projectName: 'Atlantis',
      configuration: '3 BHK',
      enquiryType: 'Enquiry',
      status: 'New',
      ownerUid: 'guest',
      isAdmin: true,
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isValidEnquiry() keys().hasOnly(...) gate',
  },
  {
    id: 2,
    name: 'Status Shortcutting on Enquiry Create',
    collectionPath: 'enquiries/enq_status_2',
    operation: 'create',
    payload: {
      customerName: 'Test Buyer',
      phone: '+91 9800000000',
      email: 'buyer@example.com',
      projectName: 'Atlantis',
      configuration: '3 BHK',
      enquiryType: 'Enquiry',
      status: 'Closed',
      ownerUid: 'guest',
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: "incoming().status == 'New'",
  },
  {
    id: 3,
    name: 'Owner Spoofing on Enquiry Create',
    collectionPath: 'enquiries/enq_spoof_3',
    operation: 'create',
    payload: {
      customerName: 'Test Buyer',
      phone: '+91 9800000000',
      email: 'buyer@example.com',
      projectName: 'Vivesta',
      configuration: '2 BHK',
      enquiryType: 'Site Visit',
      status: 'New',
      ownerUid: 'victim_uid_123',
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'incoming().ownerUid == request.auth.uid',
  },
  {
    id: 4,
    name: 'Blanket Enquiry Scraping',
    collectionPath: 'enquiries',
    operation: 'list',
    payload: {},
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'allow list: if isAdmin() || (isSignedIn() && isVerified() && resource.data.ownerUid == request.auth.uid)',
  },
  {
    id: 5,
    name: 'ID Poisoning on Document Path',
    collectionPath: 'enquiries/../../admins/hacker',
    operation: 'create',
    payload: {},
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isValidId(enquiryId)',
  },
  {
    id: 6,
    name: 'Unverified Email Admin Spoof',
    collectionPath: 'projects/proj_1',
    operation: 'create',
    payload: { title: 'Spoofed Project' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isAdmin() checks request.auth.token.email_verified == true',
  },
  {
    id: 7,
    name: 'Non-Admin Project Mutation',
    collectionPath: 'projects/proj_2',
    operation: 'create',
    payload: { title: 'Unauthorized Tower' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'allow create: if isAdmin()',
  },
  {
    id: 8,
    name: 'Enquiry PII Mutation on Update',
    collectionPath: 'enquiries/enq_1',
    operation: 'update',
    payload: { email: 'tampered@example.com', status: 'Contacted' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: "incoming().diff(existing()).affectedKeys().hasOnly(['status', 'updatedAt'])",
  },
  {
    id: 9,
    name: 'Client Timestamp Forgery',
    collectionPath: 'enquiries/enq_9',
    operation: 'create',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'incoming().createdAt == request.time',
  },
  {
    id: 10,
    name: 'Self-Promotion to Admin Collection',
    collectionPath: 'admins/attacker_uid',
    operation: 'create',
    payload: { role: 'superadmin' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'match /admins/{adminId} { allow create, update, delete: if false; }',
  },
  {
    id: 11,
    name: 'Oversized Array Value Poisoning on Project',
    collectionPath: 'projects/proj_poison',
    operation: 'create',
    payload: { configurations: new Array(25).fill('2 BHK') },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'data.configurations.size() <= 10',
  },
  {
    id: 12,
    name: 'Cross-User Saved Layout Deletion',
    collectionPath: 'savedLayouts/layout_other',
    operation: 'delete',
    payload: {},
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'existing().ownerUid == request.auth.uid',
  },
];
