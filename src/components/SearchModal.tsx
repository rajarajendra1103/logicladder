import { useEffect, useMemo, useRef, useState } from 'react';
import type { LessonDefinition } from '../data/types';
import type { RecentLessonEntry } from '../state/storage';

interface SearchModalProps {
  isOpen: boolean;
  lessons: LessonDefinition[];
  totalStepsCount: number;
  completedLessonIds: string[];
  recentLessons: RecentLessonEntry[];
  onSelectLesson: (lessonId: string, stepIndex?: number) => void;
  onClose: () => void;
}

export function SearchModal({
  isOpen,
  lessons,
  totalStepsCount,
  completedLessonIds,
  recentLessons,
  onSelectLesson,
  onClose,
}: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setSelectedIndex(0);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 10);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return lessons;
    return lessons.filter((lesson) => {
      const haystack = [
        lesson.title,
        lesson.chapterTitle,
        lesson.summary,
        ...lesson.keywords,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [lessons, query]);

  const recentItems = useMemo(() => {
    if (query.trim()) return [];
    return recentLessons
      .map((entry) => {
        const lesson = lessons.find((l) => l.id === entry.lessonId);
        return lesson ? { lesson, stepIndex: entry.stepIndex } : null;
      })
      .filter((x): x is { lesson: LessonDefinition; stepIndex: number } => x !== null)
      .slice(0, 3);
  }, [query, recentLessons, lessons]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((i) => (filtered.length > 0 ? (i + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((i) =>
          filtered.length > 0 ? (i - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault();
        onSelectLesson(filtered[selectedIndex].id, 0);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, filtered, selectedIndex, onSelectLesson, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Search lessons"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="search-modal">
        <div className="search-input-row">
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.8" />
            <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            id="lesson-search-input"
            name="lessonSearch"
            type="text"
            className="search-input"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search HTML tags, box-sizing, flex, grid..."
            aria-label="Search lessons and CSS properties"
          />
          <kbd className="kbd-cap">esc</kbd>
        </div>

        <div className="search-results">
          {recentItems.length > 0 && (
            <>
              <div className="search-group-label">RECENT</div>
              {recentItems.map(({ lesson, stepIndex }) => (
                <button
                  key={`recent-${lesson.id}`}
                  type="button"
                  className="search-result-item"
                  onClick={() => onSelectLesson(lesson.id, stepIndex)}
                >
                  <div>
                    <div className="search-result-title">{lesson.title}</div>
                    <div className="search-result-sub">
                      {lesson.chapterNumber}. {lesson.chapterTitle} · Resume step {stepIndex + 1}
                    </div>
                  </div>
                  <span className="meta-pill">Resume</span>
                </button>
              ))}
            </>
          )}

          <div className="search-group-label">
            {query.trim() ? `RESULTS (${filtered.length})` : 'ALL LESSONS'}
          </div>

          {filtered.length === 0 ? (
            <div className="inspector-empty">No lessons match "{query}".</div>
          ) : (
            filtered.map((lesson, idx) => {
              const isSelected = idx === selectedIndex;
              const isDone = completedLessonIds.includes(lesson.id);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  className={`search-result-item ${isSelected ? 'is-selected' : ''}`}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => onSelectLesson(lesson.id, 0)}
                >
                  <div>
                    <div className="search-result-title">{lesson.title}</div>
                    <div className="search-result-sub">
                      {lesson.chapterNumber}. {lesson.chapterTitle} · {lesson.steps.length}{' '}
                      {lesson.steps.length === 1 ? 'step' : 'steps'}
                    </div>
                  </div>
                  {isDone && <span className="done-check">✓</span>}
                </button>
              );
            })
          )}
        </div>

        <div className="search-footer">
          <span>↑ ↓ move · ↵ open · esc close</span>
          <span>
            {lessons.length} lessons · {totalStepsCount} steps
          </span>
        </div>
      </div>
    </div>
  );
}
