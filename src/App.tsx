import { useEffect } from 'react';
import { CanvasStage } from './components/CanvasStage';
import { CourseDrawer } from './components/CourseDrawer';
import { Header } from './components/Header';
import { LandingPage } from './components/LandingPage';
import { ProgressDashboard } from './components/ProgressDashboard';
import { SearchModal } from './components/SearchModal';
import { Sidebar } from './components/Sidebar';
import { StepTimeline } from './components/StepTimeline';
import { ChallengeView } from './components/tabs/ChallengeView';
import { PracticeView } from './components/tabs/PracticeView';
import { CURRICULUM_CHAPTERS } from './data/curriculum';
import type { WorkspaceTab } from './data/types';
import { useLessonStore } from './state/useLessonStore';

const MOBILE_TABS: { id: WorkspaceTab | 'dashboard'; label: string }[] = [
  { id: 'learn', label: 'Learn' },
  { id: 'practice', label: 'Practice' },
  { id: 'challenge', label: 'Challenge' },
  { id: 'dashboard', label: 'Dashboard' },
];

export function App() {
  const store = useLessonStore(CURRICULUM_CHAPTERS);
  const { activeLesson, activeStep, steps, stepIndex } = store;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        store.setIsSearchOpen((open) => !open);
        return;
      }

      if (inInput || store.isSearchOpen) return;

      if (e.key === '/') {
        e.preventDefault();
        store.setIsSearchOpen(true);
      } else if (e.key === '[') {
        e.preventDefault();
        store.setIsDrawerOpen((open) => !open);
      } else if (store.viewMode === 'workspace' && store.activeTab === 'learn') {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          store.nextStep();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          store.prevStep();
        } else if (e.key.toLowerCase() === 'p') {
          e.preventDefault();
          store.toggleAutoplay();
        } else if (e.key.toLowerCase() === 'r') {
          e.preventDefault();
          store.replayStep();
        } else if (e.key === '=' || e.key === '+') {
          e.preventDefault();
          store.zoomBy(0.12);
        } else if (e.key === '-') {
          e.preventDefault();
          store.zoomBy(-0.12);
        } else if (e.key.toLowerCase() === 'f') {
          e.preventDefault();
          store.resetView();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [store]);

  if (!activeLesson || !activeStep) {
    return null;
  }

  const nextStepTitle = steps[stepIndex + 1]?.title;

  return (
    <div className="app">
      <Header
        theme={store.theme}
        viewMode={store.viewMode}
        activeTab={store.activeTab}
        onOpenHome={() => store.setViewMode('landing')}
        onSelectTab={(tab) => {
          store.setActiveTab(tab);
          store.setViewMode('workspace');
        }}
        onToggleTheme={store.toggleTheme}
        onOpenSearch={() => store.setIsSearchOpen(true)}
        onOpenDashboard={() => store.setViewMode('dashboard')}
        onOpenDrawer={() => store.setIsDrawerOpen(true)}
      />

      {store.viewMode === 'landing' ? (
        <LandingPage
          chapters={store.chapters}
          completedLessonIds={store.completedLessonIds}
          totalLessonsCount={store.allLessons.length}
          hasResumeProgress={
            store.completedLessonIds.length > 0 || store.recentLessons.length > 0
          }
          userProfile={store.userProfile}
          onStartLearning={() => store.setViewMode('workspace')}
          onOpenDashboard={() => store.setViewMode('dashboard')}
          onOpenDrawer={() => store.setIsDrawerOpen(true)}
          onSelectLesson={store.selectLesson}
          onImportFileText={store.importProgressSnapshot}
        />
      ) : store.viewMode === 'dashboard' ? (
        <ProgressDashboard
          chapters={store.chapters}
          allLessons={store.allLessons}
          completedLessonIds={store.completedLessonIds}
          completedChallengeIds={store.completedChallengeIds}
          recentLessons={store.recentLessons}
          bookmarkedLessonIds={store.bookmarkedLessonIds}
          lessonNotes={store.lessonNotes}
          userProfile={store.userProfile}
          linkedFileName={store.linkedFileName}
          lastSavedAt={store.lastSavedAt}
          hasUnsavedBackup={store.hasUnsavedBackup}
          isCertificateUnlocked={store.isCertificateUnlocked}
          onUpdateProfile={store.updateUserProfile}
          onExportFile={store.exportProgressFile}
          onLinkAutoSaveFile={store.linkAutoSaveFile}
          onUnlinkAutoSaveFile={store.unlinkAutoSaveFile}
          onImportFileText={store.importProgressSnapshot}
          onResetProgress={store.resetAllProgress}
          onSelectLesson={store.selectLesson}
          onBackToWorkspace={() => store.setViewMode('workspace')}
          onBackHome={() => store.setViewMode('landing')}
        />
      ) : (
        <>
          {/* Mobile-only lesson bar + 4-mode switcher */}
          <div className="mobile-lesson-bar mobile-only">
            <button
              type="button"
              className="mobile-lesson-btn"
              onClick={() => store.setIsDrawerOpen(true)}
              aria-label="Choose chapter or lesson"
            >
              <span className="course-pill-icon" aria-hidden="true">
                ☰
              </span>
              <span className="mobile-lesson-meta">
                <span className="mobile-chapter-label">
                  {activeLesson.chapterNumber}. {activeLesson.chapterTitle}
                </span>
                <span className="mobile-lesson-title">{activeLesson.title} ▾</span>
              </span>
            </button>
            {store.activeTab === 'learn' && (
              <span className="meta-pill">
                {stepIndex + 1}/{steps.length}
              </span>
            )}
          </div>

          <div className="mobile-mode-tabs mobile-only" role="tablist" aria-label="Lesson mode">
            {MOBILE_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={t.id !== 'dashboard' && store.activeTab === t.id}
                className={`mobile-mode-btn ${t.id !== 'dashboard' && store.activeTab === t.id ? 'is-active' : ''}`}
                onClick={() => {
                  if (t.id === 'dashboard') {
                    store.setViewMode('dashboard');
                  } else {
                    store.setActiveTab(t.id);
                  }
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          {store.activeTab === 'learn' ? (
            <>
              <div className="mobile-segment mobile-only" role="tablist" aria-label="Mobile view switcher">
                <button
                  type="button"
                  role="tab"
                  aria-selected={store.mobilePanel === 'visual'}
                  className={`mobile-segment-btn ${store.mobilePanel === 'visual' ? 'is-active' : ''}`}
                  onClick={() => store.setMobilePanel('visual')}
                >
                  Diagram &amp; Preview
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={store.mobilePanel === 'code'}
                  className={`mobile-segment-btn ${store.mobilePanel === 'code' ? 'is-active' : ''}`}
                  onClick={() => store.setMobilePanel('code')}
                >
                  Box &amp; Code
                </button>
              </div>

              <div className="workspace">
                <main
                  className={`center ${store.mobilePanel !== 'visual' ? 'is-mobile-hidden' : ''}`}
                  aria-label="Interactive lesson stage"
                >
                  <CanvasStage
                    lesson={activeLesson}
                    step={activeStep}
                    replayNonce={store.replayNonce}
                    panZoom={store.panZoom}
                    setPanZoom={store.setPanZoom}
                    zoomBy={store.zoomBy}
                    resetView={store.resetView}
                    autoplay={store.autoplay}
                    onToggleAutoplay={store.toggleAutoplay}
                    onReplay={store.replayStep}
                    onOpenDrawer={() => store.setIsDrawerOpen(true)}
                    activeProvenanceId={store.activeProvenanceId}
                    pinnedProvenanceId={store.pinnedProvenanceId}
                    onHoverProvenance={store.setHoveredProvenanceId}
                    onTogglePinProvenance={store.togglePinProvenance}
                    isHiddenOnMobile={store.mobilePanel !== 'visual'}
                  />

                  <StepTimeline
                    variant="desktop"
                    steps={steps}
                    stepIndex={stepIndex}
                    hasNextLesson={store.hasNextLesson}
                    onSelectStep={store.goToStep}
                    onPrev={store.prevStep}
                    onNext={store.nextStep}
                  />
                </main>

                <Sidebar
                  lessonId={activeLesson.id}
                  lessonSummary={activeLesson.summary}
                  isBookmarked={store.bookmarkedLessonIds.includes(activeLesson.id)}
                  noteText={store.lessonNotes[activeLesson.id] ?? ''}
                  step={activeStep}
                  stepIndex={stepIndex}
                  totalSteps={steps.length}
                  nextStepTitle={nextStepTitle}
                  hasNextLesson={store.hasNextLesson}
                  activeProvenanceId={store.activeProvenanceId}
                  onHoverProvenance={store.setHoveredProvenanceId}
                  onTogglePinProvenance={store.togglePinProvenance}
                  onToggleBookmark={() => store.toggleBookmark(activeLesson.id)}
                  onChangeNote={(txt) => store.updateLessonNote(activeLesson.id, txt)}
                  onPrev={store.prevStep}
                  onNext={store.nextStep}
                  mobilePanel={store.mobilePanel}
                />
              </div>

              <StepTimeline
                variant="mobile"
                steps={steps}
                stepIndex={stepIndex}
                hasNextLesson={store.hasNextLesson}
                onSelectStep={store.goToStep}
                onPrev={store.prevStep}
                onNext={store.nextStep}
              />
            </>
          ) : (
            <main className="tab-main-shell" aria-label={`${store.activeTab} workspace`}>
              <div className="tab-context-bar desktop-only">
                <button
                  type="button"
                  className="course-pill-inline"
                  onClick={() => store.setIsDrawerOpen(true)}
                  title="Open curriculum drawer ([)"
                >
                  <span className="course-pill-icon" aria-hidden="true">
                    ☰
                  </span>
                  <span>
                    <strong>
                      {activeLesson.chapterNumber} {activeLesson.chapterTitle}
                    </strong>{' '}
                    › {activeLesson.title}
                  </span>
                  <kbd className="kbd-cap">[</kbd>
                </button>
              </div>

              {store.activeTab === 'practice' && (
                <PracticeView
                  lesson={activeLesson}
                  draft={store.lessonDrafts[activeLesson.id]}
                  onSaveDraft={store.updateLessonDraft}
                />
              )}
              {store.activeTab === 'challenge' && (
                <ChallengeView
                  lesson={activeLesson}
                  isCompleted={store.completedChallengeIds.includes(activeLesson.id)}
                  draft={store.lessonDrafts[activeLesson.id]}
                  onSaveDraft={store.updateLessonDraft}
                  onChallengePassed={store.markChallengeComplete}
                />
              )}
            </main>
          )}
        </>
      )}

      <CourseDrawer
        isOpen={store.isDrawerOpen}
        chapters={store.chapters}
        activeLessonId={activeLesson.id}
        completedLessonIds={store.completedLessonIds}
        completedChallengeIds={store.completedChallengeIds}
        onSelectLesson={(id) => store.selectLesson(id, 0)}
        onClose={() => store.setIsDrawerOpen(false)}
      />

      <SearchModal
        isOpen={store.isSearchOpen}
        lessons={store.allLessons}
        totalStepsCount={store.totalStepsCount}
        completedLessonIds={store.completedLessonIds}
        recentLessons={store.recentLessons}
        onSelectLesson={store.selectLesson}
        onClose={() => store.setIsSearchOpen(false)}
      />

      {store.toastMessage && (
        <div className="toast-pill" role="status" aria-live="polite">
          {store.toastMessage}
        </div>
      )}
    </div>
  );
}
