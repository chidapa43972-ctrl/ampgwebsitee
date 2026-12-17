/**
 * Phase 0 Security Rules Test Specification (Dirty Dozen Adversarial Suite)
 * Verifies that all 12 adversarial payloads against firestore.rules result in PERMISSION_DENIED.
 *
 * Run against the Firebase Emulator Suite when @firebase/rules-unit-testing is installed.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  actor: 'anonymous' | 'unverified-admin-spoof' | 'regular-user' | 'verified-admin';
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated CMS write blocked',
    actor: 'anonymous',
    operation: 'create',
    path: 'cms_news/news-fake',
    payload: { id: 'news-fake', status: 'published' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified admin email spoof blocked',
    actor: 'unverified-admin-spoof',
    operation: 'create',
    path: 'cms_news/news-spoof',
    payload: { id: 'news-spoof', status: 'published' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Non-admin authenticated write blocked',
    actor: 'regular-user',
    operation: 'create',
    path: 'cms_songs/song-hack',
    payload: { id: 'song-hack', status: 'published' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Self-assigned admin privilege escalation blocked',
    actor: 'regular-user',
    operation: 'create',
    path: 'admins/attacker-uid',
    payload: {
      uid: 'attacker-uid',
      email: 'attacker@example.com',
      role: 'admin',
      addedBy: 'attacker-uid',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow ghost field on create blocked',
    actor: 'verified-admin',
    operation: 'create',
    path: 'cms_songs/song-shadow',
    payload: {
      id: 'song-shadow',
      status: 'published',
      isSuperAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Shadow ghost field on update blocked',
    actor: 'verified-admin',
    operation: 'update',
    path: 'cms_songs/song-shake',
    payload: {
      ghostField: 'injected',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Client-forged createdAt timestamp blocked',
    actor: 'verified-admin',
    operation: 'create',
    path: 'cms_news/news-forged-time',
    payload: {
      id: 'news-forged-time',
      createdAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Immutable createdAt mutation on update blocked',
    actor: 'verified-admin',
    operation: 'update',
    path: 'cms_news/news-1797408286079',
    payload: {
      createdAt: '2021-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Unfiltered public list query scraping drafts blocked',
    actor: 'anonymous',
    operation: 'list',
    path: 'cms_news',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Direct public get of draft document blocked',
    actor: 'anonymous',
    operation: 'get',
    path: 'cms_news/news-draft-1',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'ID poisoning and oversized payload blocked',
    actor: 'verified-admin',
    operation: 'create',
    path: 'cms_achievements/bad$id!poison',
    payload: {
      id: 'bad$id!poison',
      description: { en: 'x'.repeat(25000), th: 'y' },
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'PII blanket read on /admins collection blocked',
    actor: 'regular-user',
    operation: 'list',
    path: 'admins',
    expected: 'PERMISSION_DENIED',
  },
];
