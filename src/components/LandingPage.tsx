import { useRef, useState, type ChangeEvent } from 'react';
import type { ChapterDefinition } from '../data/types';
import type { UserProfile } from '../state/storage';
import { CertificateCard } from './CertificateCard';

interface LandingPageProps {
  chapters: ChapterDefinition[];
  completedLessonIds: string[];
  totalLessonsCount: number;
  hasResumeProgress: boolean;
  userProfile?: UserProfile;
  onStartLearning: () => void;
  onOpenDashboard: () => void;
  onOpenDrawer: () => void;
  onSelectLesson: (lessonId: string, stepIndex?: number) => void;
  onImportFileText: (
    rawText: string,
    mode?: 'merge' | 'replace'
  ) =>
    | { ok: true; lessonCount: number; challengeCount: number; updatedAt: string }
    | { ok: false; error: string };
}

export function LandingPage({
  chapters,
  completedLessonIds,
  totalLessonsCount,
  hasResumeProgress,
  userProfile,
  onStartLearning,
  onOpenDashboard,
  onOpenDrawer,
  onSelectLesson,
  onImportFileText,
}: LandingPageProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadNotice, setUploadNotice] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);

  // Strictly only two sample lessons on the landing page (1 HTML + 1 CSS)
  const htmlStarter =
    chapters.find((c) => c.number === '01')?.lessons[0] ?? chapters[0]?.lessons[0];
  const cssStarter =
    chapters.find((c) => c.number === '02')?.lessons[0] ?? chapters[1]?.lessons[0];
  const previewLessons = [htmlStarter, cssStarter].filter(
    (item): item is NonNullable<typeof htmlStarter> => Boolean(item)
  );

  const overallPct =
    totalLessonsCount > 0 ? Math.round((completedLessonIds.length / totalLessonsCount) * 100) : 0;

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = onImportFileText(text, 'merge');
      if (res.ok) {
        setUploadNotice({
          tone: 'ok',
          text: `Loaded "${file.name}" — ${res.lessonCount} lessons & ${res.challengeCount} challenges updated!`,
        });
      } else {
        setUploadNotice({ tone: 'err', text: res.error });
      }
    } catch {
      setUploadNotice({ tone: 'err', text: 'Could not read that file.' });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <main className="landing-page" aria-label="LogicLadder home">
      <div className="landing-container">
        {/* Hero */}
        <section className="landing-hero">
          <div className="landing-hero-copy">
            <div className="landing-logo-row">
              <div className="landing-logo-badge">
                <img
                  src="/logicladder-logo.jpg"
                  alt="𝓛ogic𝓛ader"
                  className="landing-logo-img"
                />
              </div>
              {userProfile?.name.trim() && (
                <div className="landing-user-pill">
                  {userProfile.avatarDataUrl ? (
                    <img
                      src={userProfile.avatarDataUrl}
                      alt=""
                      className="landing-user-avatar"
                    />
                  ) : (
                    <span className="landing-user-initial">
                      {userProfile.name.trim()[0].toUpperCase()}
                    </span>
                  )}
                  <span>Welcome back, {userProfile.name.trim()}!</span>
                </div>
              )}
            </div>

            <span className="landing-eyebrow">
              {chapters.length} CHAPTERS · {totalLessonsCount} LESSONS · ZERO LOGIN
            </span>

            <h1 className="landing-title">
              Learn HTML &amp; CSS step by step — see how browsers draw every pixel.
            </h1>

            <p className="landing-lead">
              Simple, beginner-friendly explanations paired with an interactive DOM, Box Model,
              Flexbox, and Grid visualizer, guided practice exercises, and instant challenge checks.
            </p>

            <div className="landing-cta-row">
              <button type="button" className="btn-primary landing-cta-main" onClick={onStartLearning}>
                {hasResumeProgress ? 'Continue Learning →' : 'Start Learning Free →'}
              </button>

              <button
                type="button"
                className="btn-secondary landing-cta-btn"
                onClick={onOpenDashboard}
              >
                Open Dashboard ({overallPct}%)
              </button>

              <label className="btn-secondary landing-cta-btn progress-file-btn">
                Upload Progress (.json)
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleUpload}
                  aria-label="Upload saved progress JSON on home"
                  className="sr-only-input"
                />
              </label>
            </div>

            {uploadNotice && (
              <div
                className={`progress-status-note ${uploadNotice.tone === 'ok' ? 'is-ok' : 'is-err'}`}
                role="status"
              >
                {uploadNotice.text}
              </div>
            )}
          </div>

          <aside className="landing-hero-panel" aria-label="Website highlights">
            <div className="landing-panel-card">
              <div className="landing-panel-head">
                <span className="step-counter">3 LEARNING MODES</span>
                <span className="meta-pill tone-ok">No Signup Needed</span>
              </div>

              <ul className="landing-feature-list">
                <li>
                  <span className="landing-feature-num">01</span>
                  <div>
                    <strong>Visual Learn Canvas</strong>
                    <p>Trace HTML → Browser Engine → Live Preview with simple words and pan/zoom diagrams.</p>
                  </div>
                </li>
                <li>
                  <span className="landing-feature-num">02</span>
                  <div>
                    <strong>Guided Practice Exercises</strong>
                    <p>Follow step-by-step mini tasks inside a live HTML &amp; CSS code editor.</p>
                  </div>
                </li>
                <li>
                  <span className="landing-feature-num">03</span>
                  <div>
                    <strong>Auto-Checked Challenges</strong>
                    <p>Verify real DOM &amp; computed CSS rules in the browser to earn ★ badges.</p>
                  </div>
                </li>
              </ul>
            </div>
          </aside>
        </section>

        {/* Website Features */}
        <section className="landing-section" aria-label="Website features">
          <div className="landing-track-head">
            <h2 className="landing-section-title">Website Features</h2>
            <p className="landing-section-sub">
              Built so complete beginners understand how code turns into real layouts.
            </p>
          </div>
          <div className="landing-info-grid">
            <article className="landing-info-card">
              <span className="landing-track-badge is-html">VISUALIZER</span>
              <h3>Cross-Hover Inspector</h3>
              <p>
                Hover any tag, diagram box, or computed style row to highlight where it came from
                across all panels at once.
              </p>
            </article>
            <article className="landing-info-card">
              <span className="landing-track-badge is-css">BEGINNER TO INTERMEDIATE</span>
              <h3>Simple Explanations</h3>
              <p>
                Every step explains what a rule is, every small attribute detail, and common mistakes
                to avoid in plain language.
              </p>
            </article>
            <article className="landing-info-card">
              <span className="landing-track-badge is-html">ANY DEVICE</span>
              <h3>Desktop, Tablet &amp; Mobile</h3>
              <p>
                Explore interactive pan/zoom diagrams on Desktop/Tablet or switch smoothly between
                Diagram, Box &amp; Code tabs on Mobile.
              </p>
            </article>
          </div>
        </section>

        {/* How Dashboard Works */}
        <section className="landing-section" aria-label="How dashboard works">
          <div className="landing-track-head">
            <h2 className="landing-section-title">How Your Dashboard &amp; Profile Work</h2>
            <p className="landing-section-sub">
              Zero login and zero cloud database — your learning file stays safely under your control.
            </p>
          </div>
          <div className="landing-info-grid">
            <article className="landing-info-card">
              <span className="landing-feature-num">STEP 1</span>
              <h3>Set Up Profile &amp; Track Progress</h3>
              <p>
                Add your name, gender, and profile photo in the Dashboard and watch chapter bars,
                lessons read, and ★ challenges update automatically.
              </p>
            </article>
            <article className="landing-info-card">
              <span className="landing-feature-num">STEP 2</span>
              <h3>Save File to Your Device or Drive</h3>
              <p>
                Click <strong>Save File to Device</strong> (or link an auto-save file) to keep a{' '}
                <code>logicladder-progress.json</code> copy on your computer or Drive folder.
              </p>
            </article>
            <article className="landing-info-card">
              <span className="landing-feature-num">STEP 3</span>
              <h3>Upload Anytime to Update Details</h3>
              <p>
                Every time you open the Dashboard (even on a new browser), upload your saved{' '}
                <code>.json</code> file to restore and update all lessons, challenges, and profile info.
              </p>
            </article>
          </div>
        </section>

        {/* Only 2 Starter Lessons on Landing Page */}
        <section className="landing-tracks" aria-label="Starter lessons preview">
          <div className="landing-preview-header">
            <div>
              <h2 className="landing-section-title">Try a Lesson (2 Starter Picks)</h2>
              <p className="landing-section-sub">
                Start with one HTML lesson and one CSS lesson below, or browse all {chapters.length}{' '}
                chapters in the menu.
              </p>
            </div>
            <button type="button" className="btn-secondary" onClick={onOpenDrawer}>
              Browse All {chapters.length} Chapters
            </button>
          </div>

          <div className="landing-two-grid">
            {previewLessons.map((lesson, idx) => (
              <button
                key={lesson.id}
                type="button"
                className="landing-chapter-card"
                onClick={() => onSelectLesson(lesson.id, 0)}
              >
                <div className="landing-chapter-top">
                  <span className={`landing-track-badge ${idx === 0 ? 'is-html' : 'is-css'}`}>
                    {idx === 0 ? 'HTML · CH 01' : 'CSS · CH 02'}
                  </span>
                  <span className="progress-chapter-count">{lesson.steps.length} steps</span>
                </div>
                <h3 className="landing-chapter-title">{lesson.title}</h3>
                <p className="landing-chapter-desc">{lesson.summary}</p>
              </button>
            ))}
          </div>
        </section>

        {/* Sample Certificate Preview on Landing Page */}
        <section className="landing-section" aria-label="Sample certificate">
          <div className="landing-preview-header">
            <div>
              <h2 className="landing-section-title">Earn Your Official Certificate</h2>
              <p className="landing-section-sub">
                Locked until you complete all {chapters.length} chapters ({totalLessonsCount}{' '}
                lessons &amp; {totalLessonsCount} challenges) inside 𝓛ogic𝓛ader.
              </p>
            </div>
            <button type="button" className="btn-secondary" onClick={onOpenDashboard}>
              Check Unlock Status
            </button>
          </div>

          <CertificateCard
            variant="sample"
            learnerName={userProfile?.name}
            chaptersCount={chapters.length}
            lessonsCount={totalLessonsCount}
            challengesCount={totalLessonsCount}
          />
        </section>

        <footer className="landing-footer">
          <span>Made @2026 · 𝓛ogic𝓛ader</span>
          <span>Visual HTML &amp; CSS Learning Studio</span>
        </footer>
      </div>
    </main>
  );
}
