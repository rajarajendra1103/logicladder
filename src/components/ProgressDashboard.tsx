import { useMemo, useRef, useState, type ChangeEvent } from 'react';
import type { ChapterDefinition, LessonDefinition } from '../data/types';
import { supportsFileSystemSave } from '../state/progressFile';
import { computeLocalProgressSeal } from '../state/progressSecurity';
import type { GenderOption, RecentLessonEntry, UserProfile } from '../state/storage';
import { CertificateCard } from './CertificateCard';

interface ProgressDashboardProps {
  chapters: ChapterDefinition[];
  allLessons: LessonDefinition[];
  completedLessonIds: string[];
  completedChallengeIds: string[];
  recentLessons: RecentLessonEntry[];
  bookmarkedLessonIds: string[];
  lessonNotes: Record<string, string>;
  userProfile: UserProfile;
  linkedFileName: string | null;
  lastSavedAt: string | null;
  hasUnsavedBackup: boolean;
  isCertificateUnlocked: boolean;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onExportFile: () => void;
  onLinkAutoSaveFile: () => void;
  onUnlinkAutoSaveFile: () => void;
  onImportFileText: (
    rawText: string,
    mode?: 'merge' | 'replace'
  ) =>
    | { ok: true; lessonCount: number; challengeCount: number; updatedAt: string }
    | { ok: false; error: string };
  onResetProgress: () => void;
  onSelectLesson: (lessonId: string, stepIndex?: number) => void;
  onBackToWorkspace: () => void;
  onBackHome: () => void;
}

const GENDER_OPTIONS: { value: GenderOption; label: string }[] = [
  { value: 'prefer-not-to-say', label: 'Prefer not to say' },
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'non-binary', label: 'Non-binary' },
  { value: 'other', label: 'Other' },
];

async function readImageAsCompactDataUrl(file: File): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.readAsDataURL(file);
  });

  if (typeof document === 'undefined' || !rawDataUrl) return rawDataUrl;

  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const size = 128;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }
      const minSide = Math.min(img.width, img.height);
      const sx = (img.width - minSide) / 2;
      const sy = (img.height - minSide) / 2;
      ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
      resolve(canvas.toDataURL('image/jpeg', 0.84));
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

export function ProgressDashboard({
  chapters,
  allLessons,
  completedLessonIds,
  completedChallengeIds,
  recentLessons,
  bookmarkedLessonIds,
  lessonNotes,
  userProfile,
  linkedFileName,
  lastSavedAt,
  hasUnsavedBackup,
  isCertificateUnlocked,
  onUpdateProfile,
  onExportFile,
  onLinkAutoSaveFile,
  onUnlinkAutoSaveFile,
  onImportFileText,
  onResetProgress,
  onSelectLesson,
  onBackToWorkspace,
  onBackHome,
}: ProgressDashboardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [statusNote, setStatusNote] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const stats = useMemo(() => {
    const lessonSet = new Set(completedLessonIds);
    const challengeSet = new Set(completedChallengeIds);
    let totalLessons = 0;
    let completedChapters = 0;

    const chapterRows = chapters.map((ch) => {
      totalLessons += ch.lessons.length;
      const doneLessons = ch.lessons.filter((l) => lessonSet.has(l.id)).length;
      const doneChallenges = ch.lessons.filter((l) => challengeSet.has(l.id)).length;
      const isDone = ch.lessons.length > 0 && doneLessons === ch.lessons.length;
      if (isDone) completedChapters += 1;
      const nextLesson =
        ch.lessons.find((l) => !lessonSet.has(l.id) || !challengeSet.has(l.id)) ?? ch.lessons[0];
      const pct = ch.lessons.length > 0 ? Math.round((doneLessons / ch.lessons.length) * 100) : 0;
      return {
        chapter: ch,
        doneLessons,
        doneChallenges,
        total: ch.lessons.length,
        pct,
        nextLessonId: nextLesson?.id,
      };
    });

    const overallPct =
      totalLessons > 0 ? Math.round((completedLessonIds.length / totalLessons) * 100) : 0;

    const recentResolved = recentLessons
      .map((entry) => {
        const lesson = allLessons.find((l) => l.id === entry.lessonId);
        return lesson ? { lesson, stepIndex: entry.stepIndex } : null;
      })
      .filter((x): x is { lesson: LessonDefinition; stepIndex: number } => x !== null);

    const bookmarkedResolved = bookmarkedLessonIds
      .map((id) => allLessons.find((l) => l.id === id))
      .filter((x): x is LessonDefinition => Boolean(x));

    const notesCount = Object.keys(lessonNotes).length;

    return {
      totalLessons,
      completedChapters,
      overallPct,
      chapterRows,
      recentResolved,
      bookmarkedResolved,
      notesCount,
    };
  }, [
    chapters,
    allLessons,
    completedLessonIds,
    completedChallengeIds,
    recentLessons,
    bookmarkedLessonIds,
    lessonNotes,
  ]);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = onImportFileText(text, 'merge');
      if (result.ok) {
        setStatusNote({
          tone: 'ok',
          text: `Loaded "${file.name}" — ${result.lessonCount} lessons & ${result.challengeCount} challenges updated!`,
        });
      } else {
        setStatusNote({ tone: 'err', text: result.error });
      }
    } catch {
      setStatusNote({ tone: 'err', text: 'Could not read the selected file.' });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compactUrl = await readImageAsCompactDataUrl(file);
      if (compactUrl) {
        onUpdateProfile({ avatarDataUrl: compactUrl });
      }
    } catch {
      setStatusNote({ tone: 'err', text: 'Could not load profile picture.' });
    } finally {
      if (avatarInputRef.current) avatarInputRef.current.value = '';
    }
  };

  const fsSupported = supportsFileSystemSave();
  const displayInitial = (userProfile.name.trim()[0] || 'L').toUpperCase();
  const verificationCode = useMemo(
    () =>
      isCertificateUnlocked
        ? computeLocalProgressSeal(completedLessonIds, completedChallengeIds)
        : undefined,
    [isCertificateUnlocked, completedLessonIds, completedChallengeIds]
  );

  return (
    <main className="dashboard-page" aria-label="Progress dashboard">
      <div className="dashboard-container">
        <div className="dashboard-head">
          <div>
            <span className="step-counter">𝓛ogic𝓛ader · LEARNER DASHBOARD</span>
            <h1 className="dashboard-title">
              {userProfile.name.trim()
                ? `${userProfile.name.trim()}'s Learning Progress`
                : 'Your Learning Progress'}
            </h1>
          </div>
          <div className="dashboard-head-actions">
            <button type="button" className="btn-secondary" onClick={onBackHome}>
              ← Home
            </button>
            <button
              type="button"
              className="btn-secondary"
              disabled={!isCertificateUnlocked}
              onClick={() => window.print()}
              title={
                isCertificateUnlocked
                  ? 'Print official certificate or save as PDF'
                  : `Locked: Complete all ${stats.totalLessons} lessons and ${stats.totalLessons} challenges to unlock`
              }
            >
              {isCertificateUnlocked ? 'Print Certificate' : '🔒 Certificate Locked'}
            </button>
            <button type="button" className="btn-primary" onClick={onBackToWorkspace}>
              Resume Lesson →
            </button>
          </div>
        </div>

        {/* Profile Setup Card */}
        <section className="profile-card" aria-label="Learner profile">
          <div className="profile-avatar-col">
            <div className="profile-avatar-circle">
              {userProfile.avatarDataUrl ? (
                <img
                  src={userProfile.avatarDataUrl}
                  alt={userProfile.name ? `${userProfile.name} avatar` : 'Profile avatar'}
                  className="profile-avatar-img"
                />
              ) : (
                <span aria-hidden="true">{displayInitial}</span>
              )}
            </div>
            <div className="profile-avatar-btns">
              <label className="btn-secondary profile-photo-btn">
                Upload Photo
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  aria-label="Upload profile picture"
                  className="sr-only-input"
                />
              </label>
              {userProfile.avatarDataUrl && (
                <button
                  type="button"
                  className="btn-secondary profile-photo-btn"
                  onClick={() => onUpdateProfile({ avatarDataUrl: '' })}
                >
                  Remove
                </button>
              )}
            </div>
          </div>

          <div className="profile-fields-grid">
            <div className="profile-field">
              <label htmlFor="profile-name-input" className="profile-label">
                Your Name
              </label>
              <input
                id="profile-name-input"
                type="text"
                className="profile-input"
                placeholder="Enter your name"
                value={userProfile.name}
                onChange={(e) => onUpdateProfile({ name: e.target.value })}
              />
            </div>

            <div className="profile-field">
              <label htmlFor="profile-gender-select" className="profile-label">
                Gender
              </label>
              <select
                id="profile-gender-select"
                className="profile-input"
                value={userProfile.gender}
                onChange={(e) => onUpdateProfile({ gender: e.target.value as GenderOption })}
              >
                {GENDER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Summary KPI Grid */}
        <div className="progress-kpi-grid">
          <div className="progress-kpi-card">
            <span className="progress-kpi-label">OVERALL</span>
            <strong className="progress-kpi-val">{stats.overallPct}%</strong>
            <div className="progress-bar-track" aria-hidden="true">
              <div className="progress-bar-fill" style={{ width: `${stats.overallPct}%` }} />
            </div>
          </div>
          <div className="progress-kpi-card">
            <span className="progress-kpi-label">LESSONS READ</span>
            <strong className="progress-kpi-val">
              {completedLessonIds.length} / {stats.totalLessons}
            </strong>
            <span className="progress-kpi-sub">Step walkthroughs completed</span>
          </div>
          <div className="progress-kpi-card">
            <span className="progress-kpi-label">CHALLENGES ★</span>
            <strong className="progress-kpi-val">
              {completedChallengeIds.length} / {stats.totalLessons}
            </strong>
            <span className="progress-kpi-sub">Coding checks passed</span>
          </div>
          <div className="progress-kpi-card">
            <span className="progress-kpi-label">CHAPTERS</span>
            <strong className="progress-kpi-val">
              {stats.completedChapters} / {chapters.length}
            </strong>
            <span className="progress-kpi-sub">HTML &amp; CSS tracks</span>
          </div>
        </div>

        {/* Device File Save / Auto-Sync / Upload Bar */}
        <section className="progress-sync-card" aria-label="Save and upload progress file">
          <div className="progress-sync-info">
            <h2 className="progress-sync-title">Save &amp; Upload Progress File (Device / Drive)</h2>
            <p className="progress-sync-sub">
              Progress and profile details save automatically in this browser. Download a{' '}
              <code>.json</code> backup file to your device or Drive, and upload it anytime you open
              this dashboard to update every detail.
            </p>
            {lastSavedAt && (
              <p className="progress-sync-meta">
                Last synced: {new Date(lastSavedAt).toLocaleString()}
                {linkedFileName ? ` · Linked file: ${linkedFileName}` : ''}
              </p>
            )}
            {hasUnsavedBackup && (
              <p className="progress-unsaved-pill" role="status">
                New updates since last file save — download a fresh .json copy anytime.
              </p>
            )}
          </div>

          <div className="progress-sync-actions">
            <label className="btn-primary progress-file-btn">
              Upload File (.json)
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                aria-label="Upload progress JSON file"
                className="sr-only-input"
              />
            </label>

            <button type="button" className="btn-secondary" onClick={onExportFile}>
              Save File to Device
            </button>

            {fsSupported &&
              (linkedFileName ? (
                <button type="button" className="btn-secondary" onClick={onUnlinkAutoSaveFile}>
                  Unlink ({linkedFileName})
                </button>
              ) : (
                <button type="button" className="btn-secondary" onClick={onLinkAutoSaveFile}>
                  Link Auto-Save File
                </button>
              ))}
          </div>

          {statusNote && (
            <div
              className={`progress-status-note ${statusNote.tone === 'ok' ? 'is-ok' : 'is-err'}`}
              role="status"
            >
              {statusNote.text}
            </div>
          )}
        </section>

        {stats.bookmarkedResolved.length > 0 && (
          <section aria-label="Bookmarked lessons">
            <div className="progress-chapters-head">
              <h2 className="progress-sync-title">
                Bookmarked Lessons ({stats.bookmarkedResolved.length})
                {stats.notesCount > 0 ? ` · ${stats.notesCount} study notes` : ''}
              </h2>
            </div>
            <div className="dashboard-recent-row">
              {stats.bookmarkedResolved.map((lesson) => (
                <button
                  key={lesson.id}
                  type="button"
                  className="dashboard-recent-pill is-bookmarked"
                  onClick={() => onSelectLesson(lesson.id, 0)}
                >
                  <span className="progress-chapter-num">★ CH {lesson.chapterNumber}</span>
                  <span>{lesson.title}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {stats.recentResolved.length > 0 && (
          <section aria-label="Recently viewed lessons">
            <div className="progress-chapters-head">
              <h2 className="progress-sync-title">Continue Where You Left Off</h2>
            </div>
            <div className="dashboard-recent-row">
              {stats.recentResolved.map(({ lesson, stepIndex }) => (
                <button
                  key={lesson.id}
                  type="button"
                  className="dashboard-recent-pill"
                  onClick={() => onSelectLesson(lesson.id, stepIndex)}
                >
                  <span className="progress-chapter-num">CH {lesson.chapterNumber}</span>
                  <span>{lesson.title}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Chapter-by-chapter cards */}
        <section aria-label="Chapter progress">
          <div className="progress-chapters-head">
            <h2 className="progress-sync-title">All Chapters ({chapters.length})</h2>
            <span className="progress-sync-meta">Click any chapter to open its next lesson</span>
          </div>

          <div className="progress-chapter-grid">
            {stats.chapterRows.map(
              ({ chapter, doneLessons, doneChallenges, total, pct, nextLessonId }) => (
                <button
                  key={chapter.id}
                  type="button"
                  className="progress-chapter-card"
                  onClick={() => {
                    if (nextLessonId) {
                      onSelectLesson(nextLessonId, 0);
                    }
                  }}
                >
                  <div className="progress-chapter-top">
                    <span className="progress-chapter-num">CH {chapter.number}</span>
                    <span className="progress-chapter-count">
                      {doneLessons}/{total} lessons · {doneChallenges} ★
                    </span>
                  </div>
                  <div className="progress-chapter-name">{chapter.title}</div>
                  <div className="progress-bar-track" aria-hidden="true">
                    <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                </button>
              )
            )}
          </div>
        </section>

        {/* Official / Locked Certificate Section */}
        <section className="cert-dashboard-section" aria-label="Completion certificate status">
          <div className="progress-chapters-head">
            <h2 className="progress-sync-title">
              {isCertificateUnlocked
                ? 'Official Completion Certificate (Unlocked ✓)'
                : 'Completion Certificate (Locked 🔒)'}
            </h2>
            <span className="progress-sync-meta">
              {isCertificateUnlocked
                ? 'Verified 100% completion across all modules & challenges'
                : `${completedLessonIds.length}/${stats.totalLessons} lessons · ${completedChallengeIds.length}/${stats.totalLessons} challenges required`}
            </span>
          </div>

          {!isCertificateUnlocked ? (
            <div className="cert-locked-banner">
              <p>
                <strong>Complete all {chapters.length} modules, {stats.totalLessons} lessons, and{' '}
                {stats.totalLessons} coding challenges</strong> inside 𝓛ogic𝓛ader to unlock your
                official printable Orange &amp; White Certificate. Only authentic signed progress
                files generated by 𝓛ogic𝓛ader are accepted.
              </p>
            </div>
          ) : (
            <div className="cert-unlocked-wrap">
              <CertificateCard
                variant="official"
                learnerName={userProfile.name}
                chaptersCount={chapters.length}
                lessonsCount={stats.totalLessons}
                challengesCount={stats.totalLessons}
                verificationCode={verificationCode}
              />
            </div>
          )}
        </section>

        <div className="progress-footer-actions">
          {!confirmReset ? (
            <button type="button" className="btn-secondary" onClick={() => setConfirmReset(true)}>
              Reset local progress
            </button>
          ) : (
            <div className="progress-reset-confirm">
              <span>Clear all saved lessons &amp; challenges?</span>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
              >
                Confirm Reset
              </button>
              <button type="button" className="btn-secondary" onClick={() => setConfirmReset(false)}>
                Cancel
              </button>
            </div>
          )}
        </div>

        <footer className="landing-footer">
          <span>Made @2026 · 𝓛ogic𝓛ader</span>
          <span>Visual HTML &amp; CSS Learning Studio</span>
        </footer>
      </div>
    </main>
  );
}
