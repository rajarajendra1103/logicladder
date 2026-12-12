import { buildProgressSnapshot, parseProgressSnapshot } from './progressFile';
import {
  loadCompletedLessons,
  loadRecentLessons,
  loadTheme,
  loadUserProfile,
  saveCompletedLessons,
  saveRecentLessons,
  saveTheme,
  saveUserProfile,
} from './storage';

describe('Safe localStorage helpers', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('defaults safely on empty or corrupted storage', () => {
    window.localStorage.setItem('logicladder.theme', 'invalid-theme');
    window.localStorage.setItem('logicladder.completedLessons', '{bad json');
    window.localStorage.setItem('logicladder.recentLessons', '["not-an-object"]');

    expect(loadTheme()).toBe('light');
    expect(loadCompletedLessons()).toEqual([]);
    expect(loadRecentLessons()).toEqual([]);
  });

  it('persists valid theme, completed lessons, and recent history', () => {
    saveTheme('dark');
    saveCompletedLessons(['html-dom-1', 'box-model-1']);
    saveRecentLessons([{ lessonId: 'flex-1', stepIndex: 1 }]);

    expect(loadTheme()).toBe('dark');
    expect(loadCompletedLessons()).toEqual(['html-dom-1', 'box-model-1']);
    expect(loadRecentLessons()).toEqual([{ lessonId: 'flex-1', stepIndex: 1 }]);
  });

  it('builds and parses progress JSON files safely including user profile while filtering unknown IDs', () => {
    saveUserProfile({
      name: 'Maya',
      gender: 'female',
      avatarDataUrl: 'data:image/png;base64,abc',
    });
    expect(loadUserProfile().name).toBe('Maya');

    const snap = buildProgressSnapshot({
      theme: 'dark',
      activeLessonId: 'html-01-skeleton',
      stepIndex: 1,
      completedLessonIds: ['html-01-skeleton', 'unknown-id'],
      completedChallengeIds: ['html-01-skeleton'],
      recentLessons: [{ lessonId: 'html-01-skeleton', stepIndex: 1 }],
      bookmarkedLessonIds: ['html-01-skeleton'],
      lessonNotes: { 'html-01-skeleton': 'Key root tag note' },
      profile: { name: 'Maya', gender: 'female', avatarDataUrl: '' },
    });

    const valid = new Set(['html-01-skeleton']);
    const parsed = parseProgressSnapshot(JSON.stringify(snap), valid);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.data.completedLessonIds).toEqual(['html-01-skeleton']);
      expect(parsed.data.completedChallengeIds).toEqual(['html-01-skeleton']);
      expect(parsed.data.bookmarkedLessonIds).toEqual(['html-01-skeleton']);
      expect(parsed.data.lessonNotes?.['html-01-skeleton']).toBe('Key root tag note');
      expect(parsed.data.theme).toBe('dark');
      expect(parsed.data.profile?.name).toBe('Maya');
    }

    const bad = parseProgressSnapshot('not-json', valid);
    expect(bad.ok).toBe(false);

    // Tampered/forged progress JSON (missing or edited signature) must be rejected
    const forged = {
      ...snap,
      completedChallengeIds: ['html-01-skeleton', 'extra-forged'],
    };
    const forgedRes = parseProgressSnapshot(JSON.stringify(forged), valid);
    expect(forgedRes.ok).toBe(false);

    const unsigned = { ...snap };
    delete unsigned.integritySig;
    expect(parseProgressSnapshot(JSON.stringify(unsigned), valid).ok).toBe(false);
  });
});
