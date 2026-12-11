import { useEffect } from 'react';
import type { ChapterDefinition } from '../data/types';

interface CourseDrawerProps {
  isOpen: boolean;
  chapters: ChapterDefinition[];
  activeLessonId: string;
  completedLessonIds: string[];
  completedChallengeIds: string[];
  onSelectLesson: (lessonId: string) => void;
  onClose: () => void;
}

export function CourseDrawer({
  isOpen,
  chapters,
  activeLessonId,
  completedLessonIds,
  completedChallengeIds,
  onSelectLesson,
  onClose,
}: CourseDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Course curriculum"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="drawer">
        <div className="drawer-head">
          <h2 className="drawer-title">Curriculum (HTML → CSS)</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close curriculum drawer"
          >
            ✕
          </button>
        </div>

        <div className="drawer-chapters">
          {chapters.map((chapter) => (
            <div key={chapter.id}>
              <div className="drawer-chapter-title">
                {chapter.number}. {chapter.title}
              </div>
              <div className="drawer-lesson-list">
                {chapter.lessons.map((lesson) => {
                  const isActive = lesson.id === activeLessonId;
                  const isDone = completedLessonIds.includes(lesson.id);
                  const isChallengeDone = completedChallengeIds.includes(lesson.id);
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      className={`drawer-lesson-btn ${isActive ? 'is-active' : ''}`}
                      onClick={() => onSelectLesson(lesson.id)}
                    >
                      <span>{lesson.title}</span>
                      <span className="drawer-badges">
                        {isChallengeDone && (
                          <span className="challenge-star" title="Challenge passed" aria-label="Challenge passed">
                            ★
                          </span>
                        )}
                        {isDone && (
                          <span className="done-check" title="Lesson viewed" aria-label="Completed">
                            ✓
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
