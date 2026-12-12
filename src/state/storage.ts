import type { ThemeMode } from '../data/types';

const THEME_KEY = 'logicladder.theme';
const COMPLETED_KEY = 'logicladder.completedLessons';
const COMPLETED_CHALLENGES_KEY = 'logicladder.completedChallenges';
const RECENT_KEY = 'logicladder.recentLessons';
const PROFILE_KEY = 'logicladder.profile';
const BOOKMARKS_KEY = 'logicladder.bookmarks';
const NOTES_KEY = 'logicladder.notes';
const DRAFTS_KEY = 'logicladder.drafts';
const LAST_BACKUP_KEY = 'logicladder.lastBackupAt';
const PROGRESS_SEAL_KEY = 'logicladder.progressSeal';

export interface RecentLessonEntry {
  lessonId: string;
  stepIndex: number;
}

export interface LessonDraftEntry {
  practiceHtml?: string;
  practiceCss?: string;
  challengeHtml?: string;
  challengeCss?: string;
  checkedExercises?: number[];
}

export type GenderOption = 'prefer-not-to-say' | 'female' | 'male' | 'non-binary' | 'other';

export interface UserProfile {
  name: string;
  gender: GenderOption;
  avatarDataUrl: string;
}

export const DEFAULT_USER_PROFILE: UserProfile = {
  name: '',
  gender: 'prefer-not-to-say',
  avatarDataUrl: '',
};

export function loadTheme(): ThemeMode {
  try {
    const raw = window.localStorage.getItem(THEME_KEY);
    if (raw === 'dark' || raw === 'light') {
      return raw;
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}

export function loadCompletedLessons(): string[] {
  try {
    const raw = window.localStorage.getItem(COMPLETED_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.every((item) => typeof item === 'string')) {
      return parsed;
    }
  } catch {
    // Ignore malformed data
  }
  return [];
}

export function saveCompletedLessons(ids: string[]): void {
  try {
    window.localStorage.setItem(COMPLETED_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage errors
  }
}

export function loadCompletedChallenges(): string[] {
  try {
    const raw = window.localStorage.getItem(COMPLETED_CHALLENGES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.every((item) => typeof item === 'string')) {
      return parsed;
    }
  } catch {
    // Ignore malformed data
  }
  return [];
}

export function saveCompletedChallenges(ids: string[]): void {
  try {
    window.localStorage.setItem(COMPLETED_CHALLENGES_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage errors
  }
}

export function loadRecentLessons(): RecentLessonEntry[] {
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (
      Array.isArray(parsed) &&
      parsed.every(
        (item) =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as RecentLessonEntry).lessonId === 'string' &&
          typeof (item as RecentLessonEntry).stepIndex === 'number'
      )
    ) {
      return parsed as RecentLessonEntry[];
    }
  } catch {
    // Ignore malformed data
  }
  return [];
}

export function saveRecentLessons(entries: RecentLessonEntry[]): void {
  try {
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(entries.slice(0, 6)));
  } catch {
    // Ignore storage errors
  }
}

export function loadUserProfile(): UserProfile {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return DEFAULT_USER_PROFILE;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return DEFAULT_USER_PROFILE;
    const obj = parsed as Partial<UserProfile>;
    const validGenders: GenderOption[] = [
      'prefer-not-to-say',
      'female',
      'male',
      'non-binary',
      'other',
    ];
    return {
      name: typeof obj.name === 'string' ? obj.name.slice(0, 60) : '',
      gender: validGenders.includes(obj.gender as GenderOption)
        ? (obj.gender as GenderOption)
        : 'prefer-not-to-say',
      avatarDataUrl:
        typeof obj.avatarDataUrl === 'string' && obj.avatarDataUrl.startsWith('data:image/')
          ? obj.avatarDataUrl
          : '',
    };
  } catch {
    return DEFAULT_USER_PROFILE;
  }
}

export function saveUserProfile(profile: UserProfile): void {
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage errors
  }
}

export function loadBookmarkedLessons(): string[] {
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.every((x) => typeof x === 'string')) {
      return parsed;
    }
  } catch {
    // Ignore malformed storage
  }
  return [];
}

export function saveBookmarkedLessons(ids: string[]): void {
  try {
    window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage errors
  }
}

export function loadLessonNotes(): Record<string, string> {
  try {
    const raw = window.localStorage.getItem(NOTES_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed === 'object' && parsed !== null) {
      const out: Record<string, string> = {};
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v === 'string') out[k] = v;
      }
      return out;
    }
  } catch {
    // Ignore malformed storage
  }
  return {};
}

export function saveLessonNotes(notes: Record<string, string>): void {
  try {
    window.localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  } catch {
    // Ignore storage errors
  }
}

export function loadLessonDrafts(): Record<string, LessonDraftEntry> {
  try {
    const raw = window.localStorage.getItem(DRAFTS_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed === 'object' && parsed !== null) {
      return parsed as Record<string, LessonDraftEntry>;
    }
  } catch {
    // Ignore malformed storage
  }
  return {};
}

export function saveLessonDrafts(drafts: Record<string, LessonDraftEntry>): void {
  try {
    window.localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts));
  } catch {
    // Ignore storage errors
  }
}

export function loadLastBackupAt(): string | null {
  try {
    const raw = window.localStorage.getItem(LAST_BACKUP_KEY);
    return raw && raw.trim().length > 0 ? raw : null;
  } catch {
    return null;
  }
}

export function saveLastBackupAt(ts: string | null): void {
  try {
    if (ts) {
      window.localStorage.setItem(LAST_BACKUP_KEY, ts);
    } else {
      window.localStorage.removeItem(LAST_BACKUP_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function loadProgressSeal(): string | null {
  try {
    const raw = window.localStorage.getItem(PROGRESS_SEAL_KEY);
    return raw && raw.trim().length > 0 ? raw : null;
  } catch {
    return null;
  }
}

export function saveProgressSeal(seal: string | null): void {
  try {
    if (seal) {
      window.localStorage.setItem(PROGRESS_SEAL_KEY, seal);
    } else {
      window.localStorage.removeItem(PROGRESS_SEAL_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}
