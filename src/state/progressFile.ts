import type { ThemeMode } from '../data/types';
import { buildSandboxDocument } from '../utils/sandboxPreview';
import { computeSnapshotSeal, verifySnapshotSeal } from './progressSecurity';
import {
  DEFAULT_USER_PROFILE,
  type GenderOption,
  type LessonDraftEntry,
  type RecentLessonEntry,
  type UserProfile,
} from './storage';

export interface ProgressSnapshot {
  app: 'LogicLadder';
  version: 1;
  updatedAt: string;
  theme: ThemeMode;
  activeLessonId: string;
  stepIndex: number;
  completedLessonIds: string[];
  completedChallengeIds: string[];
  recentLessons: RecentLessonEntry[];
  bookmarkedLessonIds?: string[];
  lessonNotes?: Record<string, string>;
  lessonDrafts?: Record<string, LessonDraftEntry>;
  profile?: UserProfile;
  integritySig?: string;
}

export interface FileWritableHandle {
  name: string;
  createWritable: () => Promise<{
    write: (data: string) => Promise<void>;
    close: () => Promise<void>;
  }>;
}

export function buildProgressSnapshot(params: {
  theme: ThemeMode;
  activeLessonId: string;
  stepIndex: number;
  completedLessonIds: string[];
  completedChallengeIds: string[];
  recentLessons: RecentLessonEntry[];
  bookmarkedLessonIds?: string[];
  lessonNotes?: Record<string, string>;
  lessonDrafts?: Record<string, LessonDraftEntry>;
  profile?: UserProfile;
}): ProgressSnapshot {
  const updatedAt = new Date().toISOString();
  const uniqueLessons = [...new Set(params.completedLessonIds)];
  const uniqueChallenges = [...new Set(params.completedChallengeIds)];
  const integritySig = computeSnapshotSeal({
    updatedAt,
    completedLessonIds: uniqueLessons,
    completedChallengeIds: uniqueChallenges,
  });

  return {
    app: 'LogicLadder',
    version: 1,
    updatedAt,
    theme: params.theme,
    activeLessonId: params.activeLessonId,
    stepIndex: params.stepIndex,
    completedLessonIds: uniqueLessons,
    completedChallengeIds: uniqueChallenges,
    recentLessons: params.recentLessons.slice(0, 6),
    bookmarkedLessonIds: [...new Set(params.bookmarkedLessonIds ?? [])],
    lessonNotes: params.lessonNotes ?? {},
    lessonDrafts: params.lessonDrafts ?? {},
    profile: params.profile ?? DEFAULT_USER_PROFILE,
    integritySig,
  };
}

export function parseProgressSnapshot(
  rawText: string,
  validLessonIds: Set<string>
): { ok: true; data: ProgressSnapshot } | { ok: false; error: string } {
  try {
    const parsed: unknown = JSON.parse(rawText);
    if (typeof parsed !== 'object' || parsed === null) {
      return { ok: false, error: 'Invalid file format: expected a JSON progress object.' };
    }

    const obj = parsed as Record<string, unknown>;
    if (obj.app !== 'LogicLadder') {
      return {
        ok: false,
        error: 'Invalid progress file: only official 𝓛ogic𝓛ader progress files are accepted.',
      };
    }

    const hasProgressFields =
      Array.isArray(obj.completedLessonIds) || Array.isArray(obj.completedChallengeIds);
    if (!hasProgressFields) {
      return {
        ok: false,
        error: 'This JSON file does not contain LogicLadder progress fields.',
      };
    }

    const rawLessons = Array.isArray(obj.completedLessonIds)
      ? obj.completedLessonIds.filter((id): id is string => typeof id === 'string')
      : [];
    const rawChallenges = Array.isArray(obj.completedChallengeIds)
      ? obj.completedChallengeIds.filter((id): id is string => typeof id === 'string')
      : [];
    const rawUpdatedAt = typeof obj.updatedAt === 'string' ? obj.updatedAt : '';

    const isAuthentic = verifySnapshotSeal(
      {
        updatedAt: rawUpdatedAt,
        completedLessonIds: rawLessons,
        completedChallengeIds: rawChallenges,
      },
      obj.integritySig
    );

    if (!isAuthentic) {
      return {
        ok: false,
        error:
          'Security check failed: This file was modified outside 𝓛ogic𝓛ader or lacks a valid verification seal.',
      };
    }

    const filterValidIds = (arr: unknown): string[] =>
      Array.isArray(arr)
        ? [...new Set(arr.filter((id): id is string => typeof id === 'string' && validLessonIds.has(id)))]
        : [];

    const completedLessonIds = filterValidIds(obj.completedLessonIds);
    const completedChallengeIds = filterValidIds(obj.completedChallengeIds);
    const bookmarkedLessonIds = filterValidIds(obj.bookmarkedLessonIds);

    const lessonNotes: Record<string, string> = {};
    if (typeof obj.lessonNotes === 'object' && obj.lessonNotes !== null) {
      for (const [k, v] of Object.entries(obj.lessonNotes as Record<string, unknown>)) {
        if (validLessonIds.has(k) && typeof v === 'string' && v.trim().length > 0) {
          lessonNotes[k] = v;
        }
      }
    }

    const lessonDrafts: Record<string, LessonDraftEntry> = {};
    if (typeof obj.lessonDrafts === 'object' && obj.lessonDrafts !== null) {
      for (const [k, v] of Object.entries(obj.lessonDrafts as Record<string, unknown>)) {
        if (validLessonIds.has(k) && typeof v === 'object' && v !== null) {
          lessonDrafts[k] = v as LessonDraftEntry;
        }
      }
    }

    const recentLessons: RecentLessonEntry[] = Array.isArray(obj.recentLessons)
      ? obj.recentLessons
          .filter(
            (e): e is RecentLessonEntry =>
              typeof e === 'object' &&
              e !== null &&
              typeof (e as RecentLessonEntry).lessonId === 'string' &&
              validLessonIds.has((e as RecentLessonEntry).lessonId) &&
              typeof (e as RecentLessonEntry).stepIndex === 'number'
          )
          .slice(0, 6)
      : [];

    const activeLessonId =
      typeof obj.activeLessonId === 'string' && validLessonIds.has(obj.activeLessonId)
        ? obj.activeLessonId
        : '';

    const stepIndex =
      typeof obj.stepIndex === 'number' && Number.isFinite(obj.stepIndex) && obj.stepIndex >= 0
        ? Math.floor(obj.stepIndex)
        : 0;

    const theme: ThemeMode = obj.theme === 'dark' ? 'dark' : 'light';
    const updatedAt =
      typeof obj.updatedAt === 'string' && obj.updatedAt.trim().length > 0
        ? obj.updatedAt
        : new Date().toISOString();

    const rawProfile =
      typeof obj.profile === 'object' && obj.profile !== null
        ? (obj.profile as Partial<UserProfile>)
        : undefined;
    const validGenders: GenderOption[] = [
      'prefer-not-to-say',
      'female',
      'male',
      'non-binary',
      'other',
    ];
    const profile: UserProfile = rawProfile
      ? {
          name: typeof rawProfile.name === 'string' ? rawProfile.name.slice(0, 60) : '',
          gender: validGenders.includes(rawProfile.gender as GenderOption)
            ? (rawProfile.gender as GenderOption)
            : 'prefer-not-to-say',
          avatarDataUrl:
            typeof rawProfile.avatarDataUrl === 'string' &&
            rawProfile.avatarDataUrl.startsWith('data:image/')
              ? rawProfile.avatarDataUrl
              : '',
        }
      : DEFAULT_USER_PROFILE;

    return {
      ok: true,
      data: {
        app: 'LogicLadder',
        version: 1,
        updatedAt,
        theme,
        activeLessonId,
        stepIndex,
        completedLessonIds,
        completedChallengeIds,
        recentLessons,
        bookmarkedLessonIds,
        lessonNotes,
        lessonDrafts,
        profile,
      },
    };
  } catch {
    return { ok: false, error: 'Could not read file — please upload a valid .json progress file.' };
  }
}

export function downloadProgressFile(snapshot: ProgressSnapshot): void {
  const json = JSON.stringify(snapshot, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'logicladder-progress.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadStandaloneHtml(
  slug: string,
  rawHtml: string,
  rawCss: string,
  isFullDocument = false
): void {
  const docHtml = buildSandboxDocument(rawHtml, rawCss, isFullDocument);
  const blob = new Blob([docHtml], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slug || 'logicladder-lesson'}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function supportsFileSystemSave(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof (window as unknown as { showSaveFilePicker?: unknown }).showSaveFilePicker === 'function'
  );
}

export async function pickLinkedProgressFile(): Promise<FileWritableHandle | null> {
  if (!supportsFileSystemSave()) return null;
  const picker = (
    window as unknown as {
      showSaveFilePicker: (opts: unknown) => Promise<FileWritableHandle>;
    }
  ).showSaveFilePicker;
  return picker({
    suggestedName: 'logicladder-progress.json',
    types: [
      {
        description: 'LogicLadder Progress JSON',
        accept: { 'application/json': ['.json'] },
      },
    ],
  });
}

export async function writeLinkedProgressFile(
  handle: FileWritableHandle,
  snapshot: ProgressSnapshot
): Promise<void> {
  const writable = await handle.createWritable();
  await writable.write(JSON.stringify(snapshot, null, 2));
  await writable.close();
}
