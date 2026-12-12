import { useEffect, useState } from 'react';
import type { LessonDefinition } from '../../data/types';
import { downloadStandaloneHtml } from '../../state/progressFile';
import type { LessonDraftEntry } from '../../state/storage';
import { extractFilePrefix, renderFormattedText } from '../../utils/formatBeginnerText';
import { buildSandboxDocument } from '../../utils/sandboxPreview';
import {
  PreviewViewportBar,
  SandboxCodeEditor,
  type PreviewViewportSize,
} from './SandboxCodeEditor';

interface PracticeViewProps {
  lesson: LessonDefinition;
  draft?: LessonDraftEntry;
  onSaveDraft: (lessonId: string, patch: Partial<LessonDraftEntry>) => void;
}

export function PracticeView({ lesson, draft, onSaveDraft }: PracticeViewProps) {
  const [html, setHtml] = useState(draft?.practiceHtml ?? lesson.practice.starterHtml);
  const [css, setCss] = useState(draft?.practiceCss ?? lesson.practice.starterCss);
  const [editorTab, setEditorTab] = useState<'html' | 'css'>('html');
  const [splitView, setSplitView] = useState(false);
  const [previewSize, setPreviewSize] = useState<PreviewViewportSize>('full');
  const [checkedTasks, setCheckedTasks] = useState<number[]>(draft?.checkedExercises ?? []);

  useEffect(() => {
    setHtml(draft?.practiceHtml ?? lesson.practice.starterHtml);
    setCss(draft?.practiceCss ?? lesson.practice.starterCss);
    setCheckedTasks(draft?.checkedExercises ?? []);
    setEditorTab('html');
    // Only reset local state when switching lessons
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id]);

  const srcDoc = buildSandboxDocument(html, css, lesson.practice.isFullDocument);
  const exercises = lesson.practice.exercises ?? [];

  const handleHtmlChange = (next: string) => {
    setHtml(next);
    onSaveDraft(lesson.id, { practiceHtml: next });
  };

  const handleCssChange = (next: string) => {
    setCss(next);
    onSaveDraft(lesson.id, { practiceCss: next });
  };

  const toggleExercise = (idx: number) => {
    const next = checkedTasks.includes(idx)
      ? checkedTasks.filter((item) => item !== idx)
      : [...checkedTasks, idx];
    setCheckedTasks(next);
    onSaveDraft(lesson.id, { checkedExercises: next });
  };

  const handleReset = () => {
    setHtml(lesson.practice.starterHtml);
    setCss(lesson.practice.starterCss);
    onSaveDraft(lesson.id, {
      practiceHtml: lesson.practice.starterHtml,
      practiceCss: lesson.practice.starterCss,
    });
  };

  return (
    <div className="tab-workspace">
      <section className="tab-editor-pane">
        <div className="tab-pane-head">
          <div>
            <span className="step-counter">
              {lesson.chapterNumber}. {lesson.chapterTitle} · PRACTICE
            </span>
            <h2 className="tab-heading">{lesson.title}</h2>
            <p className="tab-sub">{renderFormattedText(lesson.practice.instructions)}</p>
          </div>
        </div>

        <div className="beginner-guide-strip">
          <strong>How to practice:</strong> Pick any task below, edit{' '}
          <button
            type="button"
            className="inline-file-jump is-html"
            onClick={() => setEditorTab('html')}
          >
            index.html
          </button>{' '}
          or{' '}
          <button
            type="button"
            className="inline-file-jump is-css"
            onClick={() => setEditorTab('css')}
          >
            styles.css
          </button>
          , and watch your changes update live on the right!
        </div>

        {exercises.length > 0 && (
          <div className="practice-exercises-box" aria-label="Practice exercises">
            <div className="practice-exercises-head">
              <span className="practice-exercises-title">Try these steps:</span>
              <span className="practice-exercises-count">
                {checkedTasks.length}/{exercises.length} tried
              </span>
            </div>
            <ul className="practice-exercises-list">
              {exercises.map((task, idx) => {
                const isDone = checkedTasks.includes(idx);
                const { fileTag, cleanText } = extractFilePrefix(task);
                return (
                  <li key={idx}>
                    <label className={`practice-ex-item ${isDone ? 'is-done' : ''}`}>
                      <input
                        type="checkbox"
                        checked={isDone}
                        onChange={() => toggleExercise(idx)}
                      />
                      {fileTag && (
                        <button
                          type="button"
                          className={`ex-file-pill ${fileTag === 'HTML' ? 'is-html' : 'is-css'}`}
                          title={`Open ${fileTag === 'HTML' ? 'index.html' : 'styles.css'}`}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setEditorTab(fileTag === 'HTML' ? 'html' : 'css');
                          }}
                        >
                          {fileTag}
                        </button>
                      )}
                      <span className="practice-ex-text">{renderFormattedText(cleanText)}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <SandboxCodeEditor
          html={html}
          css={css}
          editorTab={editorTab}
          splitView={splitView}
          onChangeTab={setEditorTab}
          onToggleSplit={() => setSplitView((v) => !v)}
          onChangeHtml={handleHtmlChange}
          onChangeCss={handleCssChange}
          htmlAriaLabel="Practice HTML editor"
          cssAriaLabel="Practice CSS editor"
          editorIdPrefix="practice-code"
          tabListLabel="Practice code files"
          rightActions={
            <>
              <button
                type="button"
                className="btn-secondary"
                onClick={() =>
                  downloadStandaloneHtml(
                    `${lesson.slug}-practice`,
                    html,
                    css,
                    lesson.practice.isFullDocument
                  )
                }
              >
                Download .html
              </button>
              <button type="button" className="btn-secondary" onClick={handleReset}>
                Reset code
              </button>
            </>
          }
        />
      </section>

      <section className="tab-preview-pane">
        <div className="browser-frame tab-browser-frame">
          <div className="browser-chrome">
            <div className="traffic-lights" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <div className="browser-url">live-preview/{lesson.slug}</div>
            <PreviewViewportBar size={previewSize} onChangeSize={setPreviewSize} />
          </div>
          <div className={`sandbox-stage-wrap is-size-${previewSize}`}>
            <iframe
              title="Practice live preview"
              className="sandbox-iframe"
              sandbox="allow-same-origin"
              srcDoc={srcDoc}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
