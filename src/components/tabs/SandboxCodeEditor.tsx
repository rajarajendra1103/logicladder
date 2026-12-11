import type { KeyboardEvent, ReactNode } from 'react';

export type PreviewViewportSize = 'mobile' | 'tablet' | 'full';

function insertTabAtCursor(
  e: KeyboardEvent<HTMLTextAreaElement>,
  value: string,
  onChange: (next: string) => void
): void {
  if (e.key !== 'Tab') return;
  e.preventDefault();
  const target = e.currentTarget;
  const start = target.selectionStart ?? 0;
  const end = target.selectionEnd ?? 0;
  const nextValue = `${value.slice(0, start)}  ${value.slice(end)}`;
  onChange(nextValue);
  window.requestAnimationFrame(() => {
    target.selectionStart = start + 2;
    target.selectionEnd = start + 2;
  });
}

interface PreviewViewportBarProps {
  size: PreviewViewportSize;
  onChangeSize: (next: PreviewViewportSize) => void;
}

export function PreviewViewportBar({ size, onChangeSize }: PreviewViewportBarProps) {
  const options: { id: PreviewViewportSize; label: string }[] = [
    { id: 'mobile', label: '375px' },
    { id: 'tablet', label: '768px' },
    { id: 'full', label: 'Full' },
  ];

  return (
    <div className="preview-size-switch" role="group" aria-label="Preview screen width">
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          className={`preview-size-btn ${size === opt.id ? 'is-active' : ''}`}
          aria-pressed={size === opt.id}
          onClick={() => onChangeSize(opt.id)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

interface SandboxCodeEditorProps {
  html: string;
  css: string;
  editorTab: 'html' | 'css';
  splitView: boolean;
  onChangeTab: (tab: 'html' | 'css') => void;
  onToggleSplit: () => void;
  onChangeHtml: (next: string) => void;
  onChangeCss: (next: string) => void;
  htmlAriaLabel: string;
  cssAriaLabel: string;
  editorIdPrefix: string;
  tabListLabel: string;
  rightActions?: ReactNode;
}

export function SandboxCodeEditor({
  html,
  css,
  editorTab,
  splitView,
  onChangeTab,
  onToggleSplit,
  onChangeHtml,
  onChangeCss,
  htmlAriaLabel,
  cssAriaLabel,
  editorIdPrefix,
  tabListLabel,
  rightActions,
}: SandboxCodeEditorProps) {
  return (
    <>
      <div className="challenge-toolbar">
        <div className="editor-bar-left">
          {!splitView ? (
            <div className="code-editor-tabs" role="tablist" aria-label={tabListLabel}>
              <button
                type="button"
                role="tab"
                aria-selected={editorTab === 'html'}
                className={`editor-file-tab ${editorTab === 'html' ? 'is-active' : ''}`}
                onClick={() => onChangeTab('html')}
              >
                index.html
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={editorTab === 'css'}
                className={`editor-file-tab ${editorTab === 'css' ? 'is-active' : ''}`}
                onClick={() => onChangeTab('css')}
              >
                styles.css
              </button>
            </div>
          ) : (
            <span className="step-counter">SPLIT VIEW · HTML + CSS</span>
          )}

          <button
            type="button"
            className={`btn-secondary split-toggle-btn desktop-only ${splitView ? 'is-active' : ''}`}
            aria-pressed={splitView}
            onClick={onToggleSplit}
            title="Show HTML and CSS side by side"
          >
            {splitView ? 'Tabs' : 'Split'}
          </button>
        </div>

        {rightActions && <div className="challenge-actions">{rightActions}</div>}
      </div>

      {splitView ? (
        <div className="code-split-grid">
          <div className="code-split-pane">
            <span className="code-split-label">index.html</span>
            <textarea
              id={`${editorIdPrefix}-html`}
              name={`${editorIdPrefix}Html`}
              className="code-textarea"
              value={html}
              onChange={(e) => onChangeHtml(e.target.value)}
              onKeyDown={(e) => insertTabAtCursor(e, html, onChangeHtml)}
              spellCheck={false}
              aria-label={htmlAriaLabel}
            />
          </div>
          <div className="code-split-pane">
            <span className="code-split-label">styles.css</span>
            <textarea
              id={`${editorIdPrefix}-css`}
              name={`${editorIdPrefix}Css`}
              className="code-textarea"
              value={css}
              onChange={(e) => onChangeCss(e.target.value)}
              onKeyDown={(e) => insertTabAtCursor(e, css, onChangeCss)}
              spellCheck={false}
              aria-label={cssAriaLabel}
            />
          </div>
        </div>
      ) : (
        <textarea
          id={`${editorIdPrefix}-editor`}
          name={`${editorIdPrefix}Code`}
          className="code-textarea"
          value={editorTab === 'html' ? html : css}
          onChange={(e) =>
            editorTab === 'html' ? onChangeHtml(e.target.value) : onChangeCss(e.target.value)
          }
          onKeyDown={(e) =>
            editorTab === 'html'
              ? insertTabAtCursor(e, html, onChangeHtml)
              : insertTabAtCursor(e, css, onChangeCss)
          }
          spellCheck={false}
          aria-label={editorTab === 'html' ? htmlAriaLabel : cssAriaLabel}
        />
      )}
    </>
  );
}
