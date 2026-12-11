import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  ChapterDefinition,
  LessonDefinition,
  StepDefinition,
  ThemeMode,
  WorkspaceTab,
} from '../data/types';
import {
  buildProgressSnapshot,
  downloadProgressFile,
  parseProgressSnapshot,
  pickLinkedProgressFile,
  writeLinkedProgressFile,
  type FileWritableHandle,
} from './progressFile';
import { computeLocalProgressSeal } from './progressSecurity';
import {
  loadBookmarkedLessons,
  loadCompletedChallenges,
  loadCompletedLessons,
  loadLastBackupAt,
  loadLessonDrafts,
  loadLessonNotes,
  loadProgressSeal,
  loadRecentLessons,
  loadTheme,
  loadUserProfile,
  saveBookmarkedLessons,
  saveCompletedChallenges,
  saveCompletedLessons,
  saveLastBackupAt,
  saveLessonDrafts,
  saveLessonNotes,
  saveProgressSeal,
  saveRecentLessons,
  saveTheme,
  saveUserProfile,
  type LessonDraftEntry,
  type RecentLessonEntry,
  type UserProfile,
} from './storage';

export interface PanZoomState {
  scale: number;
  tx: number;
  ty: number;
}

export const DEFAULT_PAN_ZOOM: PanZoomState = { scale: 1, tx: 0, ty: 0 };

export type MobilePanelMode = 'visual' | 'code';

export type AppViewMode = 'landing' | 'workspace' | 'dashboard';

function readInitialHashState(allLessons: LessonDefinition[]): {
  viewMode: AppViewMode;
  activeTab: WorkspaceTab;
  activeLessonId: string;
  stepIndex: number;
} {
  const fallbackLessonId = allLessons[0]?.id ?? '';
  if (typeof window === 'undefined' || !window.location.hash) {
    return { viewMode: 'landing', activeTab: 'learn', activeLessonId: fallbackLessonId, stepIndex: 0 };
  }
  const hash = window.location.hash.replace(/^#/, '');
  if (!hash || hash === 'home') {
    return { viewMode: 'landing', activeTab: 'learn', activeLessonId: fallbackLessonId, stepIndex: 0 };
  }
  if (hash === 'dashboard') {
    return { viewMode: 'dashboard', activeTab: 'learn', activeLessonId: fallbackLessonId, stepIndex: 0 };
  }
  const params = new URLSearchParams(hash);
  const lessonParam = params.get('lesson') ?? '';
  const tabParam = params.get('tab');
  const stepParam = Number.parseInt(params.get('step') ?? '0', 10);
  const matched = allLessons.find((l) => l.id === lessonParam);
  if (!matched) {
    return { viewMode: 'landing', activeTab: 'learn', activeLessonId: fallbackLessonId, stepIndex: 0 };
  }
  const validTab: WorkspaceTab =
    tabParam === 'practice' || tabParam === 'challenge' ? tabParam : 'learn';
  return {
    viewMode: 'workspace',
    activeTab: validTab,
    activeLessonId: matched.id,
    stepIndex: Number.isFinite(stepParam) && stepParam >= 0 ? stepParam : 0,
  };
}

export function useLessonStore(chapters: ChapterDefinition[]) {
  const allLessons = useMemo(
    () => chapters.flatMap((chapter) => chapter.lessons),
    [chapters]
  );

  const initialRoute = useMemo(() => readInitialHashState(allLessons), [allLessons]);

  const [viewMode, setViewMode] = useState<AppViewMode>(() => initialRoute.viewMode);
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(() => initialRoute.activeTab);
  const [activeLessonId, setActiveLessonId] = useState<string>(() => initialRoute.activeLessonId);
  const [stepIndex, setStepIndex] = useState<number>(() => initialRoute.stepIndex);
  const [autoplay, setAutoplay] = useState<boolean>(false);
  const [replayNonce, setReplayNonce] = useState<number>(0);
  const [panZoom, setPanZoom] = useState<PanZoomState>(DEFAULT_PAN_ZOOM);

  const [hoveredProvenanceId, setHoveredProvenanceId] = useState<string | null>(null);
  const [pinnedProvenanceId, setPinnedProvenanceId] = useState<string | null>(null);

  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isProgressOpen, setIsProgressOpen] = useState<boolean>(false);
  const [mobilePanel, setMobilePanel] = useState<MobilePanelMode>('visual');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>(() =>
    loadCompletedLessons()
  );
  const [completedChallengeIds, setCompletedChallengeIds] = useState<string[]>(() =>
    loadCompletedChallenges()
  );
  const [isProgressAuthentic, setIsProgressAuthentic] = useState<boolean>(() => {
    const l = loadCompletedLessons();
    const c = loadCompletedChallenges();
    if (l.length === 0 && c.length === 0) return true;
    const storedSeal = loadProgressSeal();
    return storedSeal !== null && storedSeal === computeLocalProgressSeal(l, c);
  });
  const [recentLessons, setRecentLessons] = useState<RecentLessonEntry[]>(() =>
    loadRecentLessons()
  );
  const [userProfile, setUserProfile] = useState<UserProfile>(() => loadUserProfile());
  const [bookmarkedLessonIds, setBookmarkedLessonIds] = useState<string[]>(() =>
    loadBookmarkedLessons()
  );
  const [lessonNotes, setLessonNotes] = useState<Record<string, string>>(() => loadLessonNotes());
  const [lessonDrafts, setLessonDrafts] = useState<Record<string, LessonDraftEntry>>(() =>
    loadLessonDrafts()
  );
  const [linkedFileName, setLinkedFileName] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(() => loadLastBackupAt());
  const [hasUnsavedBackup, setHasUnsavedBackup] = useState<boolean>(false);
  const linkedHandleRef = useRef<FileWritableHandle | null>(null);

  const activeLesson: LessonDefinition | undefined = useMemo(
    () => allLessons.find((l) => l.id === activeLessonId) ?? allLessons[0],
    [allLessons, activeLessonId]
  );

  const steps = activeLesson?.steps ?? [];
  const safeStepIndex = Math.min(Math.max(stepIndex, 0), Math.max(steps.length - 1, 0));
  const activeStep: StepDefinition | undefined = steps[safeStepIndex];
  const activeProvenanceId = pinnedProvenanceId ?? hoveredProvenanceId;

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    saveTheme(theme);
  }, [theme]);

  // Sync current view/lesson/tab/step to URL hash cleanly
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let nextHash = '#home';
    if (viewMode === 'dashboard') {
      nextHash = '#dashboard';
    } else if (viewMode === 'workspace' && activeLesson) {
      nextHash = `#lesson=${encodeURIComponent(activeLesson.id)}&tab=${activeTab}&step=${safeStepIndex}`;
    }
    if (window.location.hash !== nextHash) {
      try {
        window.history.replaceState(null, '', nextHash);
      } catch {
        // Ignore history restrictions in sandboxed test iframes
      }
    }
  }, [viewMode, activeLesson, activeTab, safeStepIndex]);

  useEffect(() => {
    if (!activeLesson || viewMode !== 'workspace') return;

    setRecentLessons((prev) => {
      const filtered = prev.filter((e) => e.lessonId !== activeLesson.id);
      const next = [{ lessonId: activeLesson.id, stepIndex: safeStepIndex }, ...filtered].slice(0, 6);
      saveRecentLessons(next);
      return next;
    });

    if (steps.length > 0 && safeStepIndex === steps.length - 1) {
      setCompletedLessonIds((prev) => {
        if (prev.includes(activeLesson.id)) return prev;
        const next = [...prev, activeLesson.id];
        saveCompletedLessons(next);
        if (isProgressAuthentic) {
          saveProgressSeal(computeLocalProgressSeal(next, completedChallengeIds));
        }
        setHasUnsavedBackup(true);
        return next;
      });
    }
  }, [activeLesson, safeStepIndex, steps.length, viewMode, isProgressAuthentic, completedChallengeIds]);

  useEffect(() => {
    if (!autoplay || activeTab !== 'learn') return;
    if (safeStepIndex >= steps.length - 1) {
      setAutoplay(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIndex((idx) => Math.min(idx + 1, steps.length - 1));
    }, 2600);
    return () => window.clearTimeout(timer);
  }, [autoplay, activeTab, safeStepIndex, steps.length]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const markChallengeComplete = useCallback(
    (lessonId: string) => {
      setCompletedChallengeIds((prev) => {
        if (prev.includes(lessonId)) return prev;
        const next = [...prev, lessonId];
        saveCompletedChallenges(next);
        if (isProgressAuthentic) {
          saveProgressSeal(computeLocalProgressSeal(completedLessonIds, next));
        }
        setHasUnsavedBackup(true);
        return next;
      });
    },
    [isProgressAuthentic, completedLessonIds]
  );

  const selectLesson = useCallback((lessonId: string, initialStep = 0) => {
    setActiveLessonId(lessonId);
    setStepIndex(initialStep);
    setViewMode('workspace');
    setAutoplay(false);
    setHoveredProvenanceId(null);
    setPinnedProvenanceId(null);
    setPanZoom(DEFAULT_PAN_ZOOM);
    setIsDrawerOpen(false);
    setIsSearchOpen(false);
    setIsProgressOpen(false);
  }, []);

  const goToStep = useCallback(
    (index: number) => {
      setAutoplay(false);
      setHoveredProvenanceId(null);
      setPinnedProvenanceId(null);
      setStepIndex(Math.min(Math.max(index, 0), Math.max(steps.length - 1, 0)));
    },
    [steps.length]
  );

  const nextStep = useCallback(() => {
    setAutoplay(false);
    setHoveredProvenanceId(null);
    setPinnedProvenanceId(null);
    if (safeStepIndex < steps.length - 1) {
      setStepIndex(safeStepIndex + 1);
      return;
    }
    const currentIdx = allLessons.findIndex((l) => l.id === activeLesson?.id);
    if (currentIdx >= 0 && currentIdx < allLessons.length - 1) {
      selectLesson(allLessons[currentIdx + 1].id, 0);
    }
  }, [safeStepIndex, steps.length, allLessons, activeLesson, selectLesson]);

  const prevStep = useCallback(() => {
    setAutoplay(false);
    setHoveredProvenanceId(null);
    setPinnedProvenanceId(null);
    if (safeStepIndex > 0) {
      setStepIndex(safeStepIndex - 1);
    }
  }, [safeStepIndex]);

  const toggleAutoplay = useCallback(() => {
    setAutoplay((prev) => {
      if (!prev && safeStepIndex >= steps.length - 1) {
        setStepIndex(0);
      }
      return !prev;
    });
  }, [safeStepIndex, steps.length]);

  const replayStep = useCallback(() => {
    setReplayNonce((n) => n + 1);
  }, []);

  const zoomBy = useCallback((delta: number) => {
    setPanZoom((prev) => ({
      ...prev,
      scale: Math.min(Math.max(Number((prev.scale + delta).toFixed(2)), 0.65), 1.65),
    }));
  }, []);

  const resetView = useCallback(() => {
    setPanZoom(DEFAULT_PAN_ZOOM);
  }, []);

  const togglePinProvenance = useCallback((id: string | null) => {
    if (!id) {
      setPinnedProvenanceId(null);
      return;
    }
    setPinnedProvenanceId((prev) => (prev === id ? null : id));
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  const totalStepsCount = useMemo(
    () => allLessons.reduce((acc, lesson) => acc + lesson.steps.length, 0),
    [allLessons]
  );

  const validLessonIds = useMemo(
    () => new Set(allLessons.map((lesson) => lesson.id)),
    [allLessons]
  );

  const getCurrentSnapshot = useCallback(
    () =>
      buildProgressSnapshot({
        theme,
        activeLessonId: activeLesson?.id ?? '',
        stepIndex: safeStepIndex,
        completedLessonIds,
        completedChallengeIds,
        recentLessons,
        bookmarkedLessonIds,
        lessonNotes,
        lessonDrafts,
        profile: userProfile,
      }),
    [
      theme,
      activeLesson,
      safeStepIndex,
      completedLessonIds,
      completedChallengeIds,
      recentLessons,
      bookmarkedLessonIds,
      lessonNotes,
      lessonDrafts,
      userProfile,
    ]
  );

  const updateUserProfile = useCallback((patch: Partial<UserProfile>) => {
    setUserProfile((prev) => {
      const next = { ...prev, ...patch };
      saveUserProfile(next);
      setHasUnsavedBackup(true);
      return next;
    });
  }, []);

  const toggleBookmark = useCallback((lessonId: string) => {
    setBookmarkedLessonIds((prev) => {
      const next = prev.includes(lessonId)
        ? prev.filter((id) => id !== lessonId)
        : [lessonId, ...prev];
      saveBookmarkedLessons(next);
      setHasUnsavedBackup(true);
      return next;
    });
  }, []);

  const updateLessonNote = useCallback((lessonId: string, noteText: string) => {
    setLessonNotes((prev) => {
      const next = { ...prev };
      if (noteText.trim().length === 0) {
        delete next[lessonId];
      } else {
        next[lessonId] = noteText;
      }
      saveLessonNotes(next);
      setHasUnsavedBackup(true);
      return next;
    });
  }, []);

  const updateLessonDraft = useCallback(
    (lessonId: string, patch: Partial<LessonDraftEntry>) => {
      setLessonDrafts((prev) => {
        const current = prev[lessonId] ?? {};
        const nextEntry = { ...current, ...patch };
        const next = { ...prev, [lessonId]: nextEntry };
        saveLessonDrafts(next);
        return next;
      });
    },
    []
  );

  useEffect(() => {
    const handle = linkedHandleRef.current;
    if (!handle) return;
    const snap = getCurrentSnapshot();
    writeLinkedProgressFile(handle, snap)
      .then(() => {
        setLastSavedAt(snap.updatedAt);
        saveLastBackupAt(snap.updatedAt);
        setHasUnsavedBackup(false);
      })
      .catch(() => {
        // Ignore transient write errors if permission expired
      });
  }, [getCurrentSnapshot]);

  const exportProgressFile = useCallback(() => {
    const snap = getCurrentSnapshot();
    downloadProgressFile(snap);
    setLastSavedAt(snap.updatedAt);
    saveLastBackupAt(snap.updatedAt);
    setHasUnsavedBackup(false);
    setToastMessage('Progress file saved to device ✓');
  }, [getCurrentSnapshot]);

  const linkAutoSaveFile = useCallback(async () => {
    try {
      const handle = await pickLinkedProgressFile();
      if (!handle) return;
      linkedHandleRef.current = handle;
      setLinkedFileName(handle.name);
      const snap = getCurrentSnapshot();
      await writeLinkedProgressFile(handle, snap);
      setLastSavedAt(snap.updatedAt);
      saveLastBackupAt(snap.updatedAt);
      setHasUnsavedBackup(false);
      setToastMessage(`Auto-saving to ${handle.name} ✓`);
    } catch {
      // User cancelled file picker
    }
  }, [getCurrentSnapshot]);

  const unlinkAutoSaveFile = useCallback(() => {
    linkedHandleRef.current = null;
    setLinkedFileName(null);
  }, []);

  const importProgressSnapshot = useCallback(
    (rawText: string, mode: 'merge' | 'replace' = 'merge') => {
      const parsed = parseProgressSnapshot(rawText, validLessonIds);
      if (!parsed.ok) {
        return { ok: false as const, error: parsed.error };
      }

      const incoming = parsed.data;
      const nextLessons =
        mode === 'replace'
          ? incoming.completedLessonIds
          : [...new Set([...completedLessonIds, ...incoming.completedLessonIds])];
      const nextChallenges =
        mode === 'replace'
          ? incoming.completedChallengeIds
          : [...new Set([...completedChallengeIds, ...incoming.completedChallengeIds])];
      const nextRecent =
        incoming.recentLessons.length > 0 ? incoming.recentLessons : recentLessons;

      setCompletedLessonIds(nextLessons);
      saveCompletedLessons(nextLessons);

      setCompletedChallengeIds(nextChallenges);
      saveCompletedChallenges(nextChallenges);

      setIsProgressAuthentic(true);
      saveProgressSeal(computeLocalProgressSeal(nextLessons, nextChallenges));

      setRecentLessons(nextRecent);
      saveRecentLessons(nextRecent);

      if (incoming.activeLessonId) {
        setActiveLessonId(incoming.activeLessonId);
        setStepIndex(incoming.stepIndex);
      }
      if (incoming.theme) {
        setTheme(incoming.theme);
      }
      if (incoming.bookmarkedLessonIds && incoming.bookmarkedLessonIds.length > 0) {
        const mergedBookmarks = [...new Set([...bookmarkedLessonIds, ...incoming.bookmarkedLessonIds])];
        setBookmarkedLessonIds(mergedBookmarks);
        saveBookmarkedLessons(mergedBookmarks);
      }
      if (incoming.lessonNotes && Object.keys(incoming.lessonNotes).length > 0) {
        const mergedNotes = { ...lessonNotes, ...incoming.lessonNotes };
        setLessonNotes(mergedNotes);
        saveLessonNotes(mergedNotes);
      }
      if (incoming.lessonDrafts && Object.keys(incoming.lessonDrafts).length > 0) {
        const mergedDrafts = { ...lessonDrafts, ...incoming.lessonDrafts };
        setLessonDrafts(mergedDrafts);
        saveLessonDrafts(mergedDrafts);
      }
      if (incoming.profile && (incoming.profile.name || incoming.profile.avatarDataUrl || incoming.profile.gender !== 'prefer-not-to-say')) {
        setUserProfile(incoming.profile);
        saveUserProfile(incoming.profile);
      }

      setLastSavedAt(incoming.updatedAt);
      saveLastBackupAt(incoming.updatedAt);
      setHasUnsavedBackup(false);
      setToastMessage(
        `Progress updated: ${nextLessons.length} lessons · ${nextChallenges.length} challenges ✓`
      );
      return {
        ok: true as const,
        lessonCount: nextLessons.length,
        challengeCount: nextChallenges.length,
        updatedAt: incoming.updatedAt,
      };
    },
    [
      validLessonIds,
      completedLessonIds,
      completedChallengeIds,
      recentLessons,
      bookmarkedLessonIds,
      lessonNotes,
      lessonDrafts,
    ]
  );

  const resetAllProgress = useCallback(() => {
    setCompletedLessonIds([]);
    saveCompletedLessons([]);
    setCompletedChallengeIds([]);
    saveCompletedChallenges([]);
    setRecentLessons([]);
    saveRecentLessons([]);
    setBookmarkedLessonIds([]);
    saveBookmarkedLessons([]);
    setLessonNotes({});
    saveLessonNotes({});
    setLessonDrafts({});
    saveLessonDrafts({});
    setLastSavedAt(null);
    saveLastBackupAt(null);
    saveProgressSeal(null);
    setIsProgressAuthentic(true);
    setHasUnsavedBackup(false);
    setToastMessage('All progress cleared');
  }, []);

  const hasNextLesson = useMemo(() => {
    const idx = allLessons.findIndex((l) => l.id === activeLesson?.id);
    return idx >= 0 && idx < allLessons.length - 1;
  }, [allLessons, activeLesson]);

  const isCertificateUnlocked = useMemo(
    () =>
      isProgressAuthentic &&
      allLessons.length > 0 &&
      completedLessonIds.length >= allLessons.length &&
      completedChallengeIds.length >= allLessons.length,
    [isProgressAuthentic, allLessons.length, completedLessonIds.length, completedChallengeIds.length]
  );

  return {
    chapters,
    allLessons,
    totalStepsCount,
    isCertificateUnlocked,
    isProgressAuthentic,
    viewMode,
    setViewMode,
    theme,
    toggleTheme,
    activeTab,
    setActiveTab,
    activeLesson,
    activeStep,
    stepIndex: safeStepIndex,
    steps,
    hasNextLesson,
    autoplay,
    toggleAutoplay,
    replayNonce,
    replayStep,
    panZoom,
    setPanZoom,
    zoomBy,
    resetView,
    hoveredProvenanceId,
    setHoveredProvenanceId,
    pinnedProvenanceId,
    togglePinProvenance,
    activeProvenanceId,
    isDrawerOpen,
    setIsDrawerOpen,
    isSearchOpen,
    setIsSearchOpen,
    isProgressOpen,
    setIsProgressOpen,
    mobilePanel,
    setMobilePanel,
    toastMessage,
    showToast,
    completedLessonIds,
    completedChallengeIds,
    markChallengeComplete,
    recentLessons,
    userProfile,
    updateUserProfile,
    bookmarkedLessonIds,
    toggleBookmark,
    lessonNotes,
    updateLessonNote,
    lessonDrafts,
    updateLessonDraft,
    linkedFileName,
    lastSavedAt,
    hasUnsavedBackup,
    exportProgressFile,
    linkAutoSaveFile,
    unlinkAutoSaveFile,
    importProgressSnapshot,
    resetAllProgress,
    selectLesson,
    goToStep,
    nextStep,
    prevStep,
  };
}
