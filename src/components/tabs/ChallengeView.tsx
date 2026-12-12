import { useCallback, useEffect, useRef, useState } from 'react';
import type { LessonDefinition } from '../../data/types';
import { downloadStandaloneHtml } from '../../state/progressFile';
import type { LessonDraftEntry } from '../../state/storage';
import { extractFilePrefix, renderFormattedText } from '../../utils/formatBeginnerText';
import {
  buildSandboxDocument,
  evaluateChallengeChecks,
  type CheckResult,
} from '../../utils/sandboxPreview';
import {
  PreviewViewportBar,
  SandboxCodeEditor,
  type PreviewViewportSize,
} from './SandboxCodeEditor';

interface ChallengeViewProps {
  lesson: LessonDefinition;
  isCompleted: boolean;
  draft?: LessonDraftEntry;
  onSaveDraft: (lessonId: string, patch: Partial<LessonDraftEntry>) => void;
  onChallengePassed: (lessonId: string) => void;
}

export function ChallengeView({
  lesson,
  isCompleted,
  draft,
  onSaveDraft,
  onChallengePassed,
}: ChallengeViewProps) {
  const { challenge } = lesson;
  const needsHtml = challenge.solutionHtml.trim() !== challenge.starterHtml.trim();
  const needsCss = challenge.solutionCss.trim() !== challenge.starterCss.trim();
  const defaultTab: 'html' | 'css' = needsHtml ? 'html' : needsCss ? 'css' : 'html';

  const [html, setHtml] = useState(draft?.challengeHtml ?? challenge.starterHtml);
  const [css, setCss] = useState(draft?.challengeCss ?? challenge.starterCss);
  const [editorTab, setEditorTab] = useState<'html' | 'css'>(defaultTab);
  const [splitView, setSplitView] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [previewTab, setPreviewTab] = useState<'yours' | 'target'>('yours');
  const [previewSize, setPreviewSize] = useState<PreviewViewportSize>('full');
  const [results, setResults] = useState<CheckResult[]>(() =>
    challenge.checks.map((c) => ({ id: c.id, label: c.label, passed: false }))
  );

  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    setHtml(draft?.challengeHtml ?? challenge.starterHtml);
    setCss(draft?.challengeCss ?? challenge.starterCss);
    setEditorTab(needsHtml ? 'html' : needsCss ? 'css' : 'html');
    setShowHint(false);
    setPreviewTab('yours');
    setResults(challenge.checks.map((c) => ({ id: c.id, label: c.label, passed: false })));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id, challenge]);

  const runChecks = useCallback(() => {
    const iframe = iframeRef.current;
    const doc = iframe?.contentDocument ?? null;
    const win = iframe?.contentWindow ?? null;
    const evaluated = evaluateChallengeChecks(html, doc, win, challenge.checks, css);
    setResults(evaluated);
    if (evaluated.length > 0 && evaluated.every((r) => r.passed)) {
      onChallengePassed(lesson.id);
    }
  }, [html, css, challenge.checks, lesson.id, onChallengePassed]);

  const handleHtmlChange = (next: string) => {
    setHtml(next);
    onSaveDraft(lesson.id, { challengeHtml: next });
  };

  const handleCssChange = (next: string) => {
    setCss(next);
    onSaveDraft(lesson.id, { challengeCss: next });
  };

  const userSrcDoc = buildSandboxDocument(html, css, challenge.isFullDocument);
  const targetSrcDoc = buildSandboxDocument(
    challenge.solutionHtml,
    challenge.solutionCss,
    challenge.isFullDocument
  );

  const passedCount = results.filter((r) => r.passed).length;
  const allPassed = results.length > 0 && passedCount === results.length;

  return (
    <div className="challenge-workspace">
      <section className="tab-editor-pane">
        <div className="tab-pane-head">
          <div>
            <span className="step-counter">
              {lesson.chapterNumber}. {lesson.chapterTitle} · CHALLENGE
            </span>
            <h2 className="tab-heading">{challenge.title}</h2>
            <p className="tab-sub">{renderFormattedText(challenge.prompt)}</p>
          </div>
        </div>

        <div className="beginner-guide-strip">
          <strong>What to edit:</strong>{' '}
          {needsHtml && (
            <button
              type="button"
              className="inline-file-jump is-html"
              onClick={() => setEditorTab('html')}
            >
              index.html
            </button>
          )}
          {needsHtml && needsCss && ' and '}
          {needsCss && (
            <button
              type="button"
              className="inline-file-jump is-css"
              onClick={() => setEditorTab('css')}
            >
              styles.css
            </button>
          )}
          {!needsHtml && !needsCss && 'index.html or styles.css'}{' '}
          — Checks tick off automatically as you code. Stuck? Try{' '}
          <strong>Target Preview</strong> or <strong>Hint</strong>!
        </div>

        {showHint && (
          <div className="challenge-hint-box" role="note">
            <strong>Hint:</strong> {renderFormattedText(challenge.hint)}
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
          htmlAriaLabel="Challenge HTML editor"
          cssAriaLabel="Challenge CSS editor"
          editorIdPrefix="challenge-code"
          tabListLabel="Challenge code files"
          rightActions={
            <>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowHint((h) => !h)}
              >
                {showHint ? 'Hide hint' : 'Hint'}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setHtml(challenge.starterHtml);
                  setCss(challenge.starterCss);
                  onSaveDraft(lesson.id, {
                    challengeHtml: challenge.starterHtml,
                    challengeCss: challenge.starterCss,
                  });
                }}
              >
                Reset
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setHtml(challenge.solutionHtml);
                  setCss(challenge.solutionCss);
                  onSaveDraft(lesson.id, {
                    challengeHtml: challenge.solutionHtml,
                    challengeCss: challenge.solutionCss,
                  });
                }}
              >
                Show solution
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() =>
                  downloadStandaloneHtml(
                    `${lesson.slug}-challenge`,
                    html,
                    css,
                    challenge.isFullDocument
                  )
                }
              >
                Download .html
              </button>
            </>
          }
        />
      </section>

      <section className="challenge-right-pane">
        <div className="side-card">
          <div className="side-card-head">
            <span className="side-card-title">Checks</span>
            <span className={`meta-pill ${allPassed || isCompleted ? 'tone-ok' : ''}`}>
              {allPassed ? 'Passed ✓' : `${passedCount} / ${results.length}`}
            </span>
          </div>

          <p className="checks-guide-sub">
            Auto-checked live. Compare with <strong>Target Preview</strong> below.
          </p>

          {allPassed && (
            <div className="challenge-success-banner" role="status">
              Nice work! Every check passed — challenge complete.
            </div>
          )}

          <ul className="checklist">
            {results.map((item) => {
              const { fileTag, cleanText } = extractFilePrefix(item.label);
              return (
                <li key={item.id} className={`check-item ${item.passed ? 'is-pass' : ''}`}>
                  <span className="check-mark" aria-hidden="true">
                    {item.passed ? '✓' : '○'}
                  </span>
                  {fileTag && (
                    <span className={`ex-file-pill is-static ${fileTag === 'HTML' ? 'is-html' : 'is-css'}`}>
                      {fileTag}
                    </span>
                  )}
                  <span className="check-item-text">{renderFormattedText(cleanText)}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="side-card challenge-preview-card">
          <div className="side-card-head">
            <div className="preview-switch" role="tablist" aria-label="Preview comparison">
              <button
                type="button"
                role="tab"
                aria-selected={previewTab === 'yours'}
                className={`preview-switch-btn ${previewTab === 'yours' ? 'is-active' : ''}`}
                onClick={() => setPreviewTab('yours')}
              >
                Your Result
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={previewTab === 'target'}
                className={`preview-switch-btn ${previewTab === 'target' ? 'is-active' : ''}`}
                onClick={() => setPreviewTab('target')}
              >
                Target Preview
              </button>
            </div>
            <PreviewViewportBar size={previewSize} onChangeSize={setPreviewSize} />
          </div>

          <div className="browser-frame">
            <div className="browser-chrome">
              <div className="traffic-lights" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <div className="browser-url">
                {previewTab === 'yours' ? `yours/${lesson.slug}` : `target/${lesson.slug}`}
              </div>
            </div>

            <div className={`sandbox-stage-wrap is-size-${previewSize}`}>
              <iframe
                ref={iframeRef}
                title="Your challenge preview"
                className={`sandbox-iframe challenge-iframe ${
                  previewTab === 'yours' ? '' : 'is-hidden'
                }`}
                sandbox="allow-same-origin"
                srcDoc={userSrcDoc}
                onLoad={runChecks}
              />
              {previewTab === 'target' && (
                <iframe
                  title="Target challenge preview"
                  className="sandbox-iframe challenge-iframe"
                  sandbox="allow-same-origin"
                  srcDoc={targetSrcDoc}
                />
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
