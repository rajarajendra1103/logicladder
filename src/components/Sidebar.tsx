import { Fragment, useState } from 'react';
import type { CodeLine, RenderStage, StepBadgeKind, StepDefinition } from '../data/types';

interface SidebarProps {
  lessonId: string;
  isBookmarked: boolean;
  noteText: string;
  step: StepDefinition;
  stepIndex: number;
  totalSteps: number;
  nextStepTitle?: string;
  hasNextLesson: boolean;
  activeProvenanceId: string | null;
  onHoverProvenance: (id: string | null) => void;
  onTogglePinProvenance: (id: string | null) => void;
  onToggleBookmark: () => void;
  onChangeNote: (next: string) => void;
  onPrev: () => void;
  onNext: () => void;
  mobilePanel: 'visual' | 'code';
}

const RENDER_PIPELINE: RenderStage[] = [
  'Parse HTML',
  'Parse CSS',
  'Cascade',
  'Layout',
  'Paint',
];

const BADGE_CLASS: Record<StepBadgeKind, string> = {
  CONCEPT: 'badge-a',
  MARKUP: 'badge-a',
  LAYOUT: 'badge-b',
  CHANGE: 'badge-c',
  'WATCH OUT': 'badge-warn',
};

function renderNarrativeText(paragraph: string) {
  const parts = paragraph.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code key={i} className="inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

function renderCodeTokens(line: CodeLine) {
  const text = line.text;
  if (line.lang === 'html') {
    const tokens = text.split(/(<\/?[a-zA-Z0-9-]+>?|class="[^"]*"|id="[^"]*"|>)/g);
    return tokens.map((tok, i) => {
      if (!tok) return null;
      if (tok.startsWith('<') || tok === '>') {
        return (
          <span key={i} className="t-a">
            {tok}
          </span>
        );
      }
      if (tok.startsWith('class=') || tok.startsWith('id=')) {
        return (
          <span key={i} className="t-kw">
            {tok}
          </span>
        );
      }
      return (
        <span key={i} className="t-id">
          {tok}
        </span>
      );
    });
  }

  // CSS tokenization: selector / property / value
  const colonIdx = text.indexOf(':');
  if (colonIdx !== -1 && !text.trim().endsWith('{')) {
    const prop = text.slice(0, colonIdx);
    const rest = text.slice(colonIdx);
    return (
      <>
        <span className="t-b">{prop}</span>
        <span className="t-kw">{rest}</span>
      </>
    );
  }
  if (text.trim().startsWith('.') || text.trim().startsWith('#') || text.includes('{') || text.includes('}')) {
    return <span className="t-kw">{text}</span>;
  }
  return <span className="t-id">{text}</span>;
}

export function Sidebar({
  lessonId,
  isBookmarked,
  noteText,
  step,
  stepIndex,
  totalSteps,
  nextStepTitle,
  hasNextLesson,
  activeProvenanceId,
  onHoverProvenance,
  onTogglePinProvenance,
  onToggleBookmark,
  onChangeNote,
  onPrev,
  onNext,
  mobilePanel,
}: SidebarProps) {
  const [notesOpen, setNotesOpen] = useState(false);
  const isFirst = stepIndex <= 0;
  const isFinalStep = stepIndex >= totalSteps - 1;
  const nextLabel = nextStepTitle
    ? `Next: ${nextStepTitle} →`
    : hasNextLesson
      ? 'Next lesson →'
      : 'Completed ✓';

  const codePanelHiddenOnMobile = mobilePanel !== 'code';

  return (
    <aside className="right" aria-label="Step details and code inspector">
      {/* Card 1: Step Narrative */}
      <section className="side-card step-card">
        <div className="step-card-top">
          <span className="step-counter">
            STEP {stepIndex + 1} / {totalSteps}
          </span>
          <div className="step-top-right">
            <button
              type="button"
              className={`step-bookmark-btn ${isBookmarked ? 'is-active' : ''}`}
              onClick={onToggleBookmark}
              aria-pressed={isBookmarked}
              aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark lesson'}
              title={isBookmarked ? 'Bookmarked' : 'Bookmark this lesson'}
            >
              {isBookmarked ? '★ Saved' : '☆ Save'}
            </button>
            <span className={`step-badge ${BADGE_CLASS[step.badge]}`}>{step.badge}</span>
          </div>
        </div>

        <h2 className="step-title">{step.title}</h2>

        <div className="step-prose">
          {step.narrative.map((para, idx) => (
            <p key={idx}>{renderNarrativeText(para)}</p>
          ))}
        </div>

        <div className="step-actions desktop-only">
          <button
            type="button"
            className="btn-secondary"
            onClick={onPrev}
            disabled={isFirst}
          >
            ← Back
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={onNext}
            disabled={isFinalStep && !hasNextLesson}
          >
            {nextLabel}
          </button>
        </div>

        <div className="step-notes-wrap">
          <button
            type="button"
            className="step-notes-toggle"
            aria-expanded={notesOpen}
            onClick={() => setNotesOpen((v) => !v)}
          >
            <span>{noteText.trim() ? '📝 My Study Note (saved)' : '📝 Add Study Note'}</span>
            <span>{notesOpen ? '▴' : '▾'}</span>
          </button>
          {notesOpen && (
            <textarea
              key={lessonId}
              className="step-notes-input"
              rows={3}
              placeholder="Write your own notes for this lesson (saved locally & in backup file)..."
              value={noteText}
              onChange={(e) => onChangeNote(e.target.value)}
              aria-label="Lesson study note"
            />
          )}
        </div>
      </section>

      {/* Card 2: Computed Styles / Box Inspector */}
      <section
        className={`side-card inspector-card mobile-hideable ${
          codePanelHiddenOnMobile ? 'is-mobile-hidden' : ''
        }`}
      >
        <div className="side-card-head">
          <span className="side-card-title">Computed styles</span>
          <span className={`meta-pill tone-${step.inspectorBadgeTone ?? 'neutral'}`}>
            {step.inspectorBadge}
          </span>
        </div>

        {step.inspectorEmptyMessage ? (
          <div className="inspector-empty">{step.inspectorEmptyMessage}</div>
        ) : (
          <div className="inspector-table-wrap">
            <table className="inspector-table">
              <thead>
                <tr>
                  <th>Property</th>
                  <th>Value</th>
                  <th>Origin</th>
                </tr>
              </thead>
              <tbody>
                {step.computedRows.map((row) => {
                  const matches =
                    activeProvenanceId !== null && row.provenanceId === activeProvenanceId;
                  const dimmed =
                    activeProvenanceId !== null && row.provenanceId !== activeProvenanceId;
                  return (
                    <tr
                      key={`${row.property}-${row.origin}`}
                      className={`${row.state === 'changed' ? 'is-changed' : ''} ${
                        row.state === 'warn' ? 'is-warn' : ''
                      } ${matches ? 'is-prov-match' : ''} ${dimmed ? 'is-prov-dim' : ''}`}
                      onMouseEnter={() =>
                        row.provenanceId ? onHoverProvenance(row.provenanceId) : undefined
                      }
                      onMouseLeave={() => onHoverProvenance(null)}
                      onClick={() =>
                        row.provenanceId ? onTogglePinProvenance(row.provenanceId) : undefined
                      }
                    >
                      <td className="mono-cell">{row.property}</td>
                      <td className="mono-cell val-cell">{row.value}</td>
                      <td className="origin-cell">{row.origin}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Card 3: HTML & CSS Code Card + Render Order */}
      <section
        className={`side-card code-card mobile-hideable ${
          codePanelHiddenOnMobile ? 'is-mobile-hidden' : ''
        }`}
      >
        <div className="side-card-head">
          <span className="side-card-title">HTML &amp; CSS</span>
          <span className="meta-pill">html5 / css3</span>
        </div>

        <div className="code-surface" role="region" aria-label="HTML and CSS code snippet">
          {step.codeLines.map((line) => {
            const matches =
              activeProvenanceId !== null && line.provenanceId === activeProvenanceId;
            const dimmed =
              activeProvenanceId !== null &&
              line.provenanceId !== undefined &&
              line.provenanceId !== activeProvenanceId;
            return (
              <div
                key={`${line.no}-${line.text}`}
                className={`code-row ${line.highlight ? 'is-hl' : ''} ${
                  matches ? 'is-prov-match' : ''
                } ${dimmed ? 'is-prov-dim' : ''}`}
                onMouseEnter={() =>
                  line.provenanceId ? onHoverProvenance(line.provenanceId) : undefined
                }
                onMouseLeave={() => onHoverProvenance(null)}
                onClick={() =>
                  line.provenanceId ? onTogglePinProvenance(line.provenanceId) : undefined
                }
              >
                <span className="code-no">{line.no}</span>
                <pre className="code-text">{renderCodeTokens(line)}</pre>
              </div>
            );
          })}
        </div>

        <div className="render-order">
          <span className="render-order-label">Render order</span>
          <div className="render-stages">
            {RENDER_PIPELINE.map((stage, idx) => {
              const active = step.activeRenderStages.includes(stage);
              return (
                <Fragment key={stage}>
                  {idx > 0 && <span className="render-sep">›</span>}
                  <span className={`render-chip ${active ? 'is-active' : ''}`}>{stage}</span>
                </Fragment>
              );
            })}
          </div>
        </div>
      </section>
    </aside>
  );
}
