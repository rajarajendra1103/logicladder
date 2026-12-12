import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import type { BrowserPreview, GridEngineData, PreviewNode, PreviewWidget } from '../data/types';
import { sanitizeHtmlSnippet } from '../utils/sandboxPreview';

interface MockBrowserProps {
  lessonId: string;
  stepId: string;
  preview: BrowserPreview;
  gridOverlayData?: GridEngineData;
  liveStyleOverride?: Record<string, string | number> | null;
  activeProvenanceId: string | null;
  onHoverProvenance: (id: string | null) => void;
  onTogglePinProvenance: (id: string | null) => void;
}

interface RectSnapshot {
  left: number;
  top: number;
  width: number;
  height: number;
}

function WidgetRenderer({
  widget,
  activeProvenanceId,
  onHoverProvenance,
  onTogglePinProvenance,
}: {
  widget: PreviewWidget;
  activeProvenanceId: string | null;
  onHoverProvenance: (id: string | null) => void;
  onTogglePinProvenance: (id: string | null) => void;
}) {
  if (widget.kind === 'table') {
    return (
      <table className="mb-table">
        {widget.caption && <caption>{widget.caption}</caption>}
        {widget.colClasses && widget.colClasses.length > 0 && (
          <colgroup>
            {widget.colClasses.map((cls, idx) => (
              <col key={idx} className={cls || undefined} />
            ))}
          </colgroup>
        )}
        {widget.headers && widget.headers.length > 0 && (
          <thead>
            <tr>
              {widget.headers.map((h, idx) => (
                <th key={idx} colSpan={h.colSpan} scope={(h.scope as 'col' | 'row') ?? 'col'}>
                  {h.text}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {widget.rows.map((row, rIdx) => (
            <tr key={rIdx}>
              {row.cells.map((cell, cIdx) =>
                cell.isHeader ? (
                  <th key={cIdx} colSpan={cell.colSpan} rowSpan={cell.rowSpan} scope="row">
                    {cell.text}
                  </th>
                ) : (
                  <td key={cIdx} colSpan={cell.colSpan} rowSpan={cell.rowSpan}>
                    {cell.text}
                  </td>
                )
              )}
            </tr>
          ))}
        </tbody>
        {widget.footer && widget.footer.length > 0 && (
          <tfoot>
            <tr>
              {widget.footer.map((cell, idx) => (
                <td key={idx}>{cell}</td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    );
  }

  if (widget.kind === 'image') {
    return (
      <figure className="mb-figure">
        <div className="mb-img-wrap">
          <img
            src={widget.src}
            alt={widget.alt}
            className="mb-img"
            style={widget.imgStyle as CSSProperties | undefined}
          />
          {widget.hotspots?.map((spot, idx) => (
            <span
              key={idx}
              className="mb-hotspot-dot"
              style={{ left: `${spot.leftPct}%`, top: `${spot.topPct}%` }}
              title={spot.label}
            >
              {spot.label}
            </span>
          ))}
        </div>
        {widget.caption && <figcaption className="mb-figcaption">{widget.caption}</figcaption>}
      </figure>
    );
  }

  if (widget.kind === 'rich') {
    return (
      <div
        className="mb-rich"
        dangerouslySetInnerHTML={{ __html: sanitizeHtmlSnippet(widget.html) }}
      />
    );
  }

  if (widget.kind === 'list') {
    if (widget.listType === 'ol') {
      return (
        <ol className="mb-list mb-ol">
          {widget.items.map((it, idx) => (
            <li key={idx}>{it.text}</li>
          ))}
        </ol>
      );
    }
    if (widget.listType === 'dl') {
      return (
        <dl className="mb-list mb-dl">
          {widget.items.map((it, idx) => (
            <div key={idx} className="mb-dl-row">
              {it.term && <dt>{it.term}</dt>}
              <dd>{it.text}</dd>
            </div>
          ))}
        </dl>
      );
    }
    return (
      <ul className="mb-list mb-ul">
        {widget.items.map((it, idx) => (
          <li key={idx}>{it.text}</li>
        ))}
      </ul>
    );
  }

  if (widget.kind === 'media') {
    if (widget.mediaType === 'video') {
      return (
        <div className="mb-video-card">
          <div className="mb-video-screen">
            <img
              src="/assets/images/mountain-hero.svg"
              alt={widget.title}
              className="mb-video-poster"
            />
            <span className="mb-play-circle" aria-hidden="true">
              ▶
            </span>
            <span className="mb-cc-pill">CC</span>
          </div>
          <div className="mb-media-controls">
            <span>▶ 0:08 / 1:24</span>
            <span className="mb-scrubber" aria-hidden="true">
              <span className="mb-scrubber-fill" />
            </span>
            <span>🔊</span>
          </div>
        </div>
      );
    }
    if (widget.mediaType === 'audio') {
      return (
        <div className="mb-audio-card">
          <span className="mb-audio-btn" aria-hidden="true">
            ▶
          </span>
          <div className="mb-audio-meta">
            <strong>{widget.title}</strong>
            <span className="mb-scrubber" aria-hidden="true">
              <span className="mb-scrubber-fill is-audio" />
            </span>
          </div>
        </div>
      );
    }
    return (
      <div className="mb-embed-card">
        <img src="/assets/images/card-wide.svg" alt={widget.title} className="mb-embed-img" />
        <span>{widget.subtitle ?? widget.title}</span>
      </div>
    );
  }

  if (widget.kind === 'form') {
    return (
      <div className="mb-form-widget">
        {widget.controls.map((ctrl, idx) => {
          if (ctrl.controlType === 'input') {
            return (
              <label key={idx} className="mb-field">
                {ctrl.label && <span className="mb-field-label">{ctrl.label}</span>}
                <input
                  type="text"
                  readOnly
                  value={ctrl.value ?? ''}
                  placeholder={ctrl.label}
                  className="mb-input"
                />
              </label>
            );
          }
          if (ctrl.controlType === 'select') {
            return (
              <label key={idx} className="mb-field">
                {ctrl.label && <span className="mb-field-label">{ctrl.label}</span>}
                <select className="mb-select" defaultValue={ctrl.options?.[0]}>
                  {(ctrl.options ?? ['Thin', 'Deep']).map((opt, oIdx) => (
                    <option key={oIdx}>{opt}</option>
                  ))}
                </select>
              </label>
            );
          }
          if (ctrl.controlType === 'radio' || ctrl.controlType === 'checkbox') {
            return (
              <label key={idx} className="mb-check-line">
                <input
                  type={ctrl.controlType}
                  readOnly
                  checked={ctrl.checked ?? idx === 0}
                  className="mb-check-input"
                />
                <span>{ctrl.label}</span>
              </label>
            );
          }
          if (ctrl.controlType === 'textarea') {
            return (
              <textarea
                key={idx}
                readOnly
                rows={2}
                value={ctrl.value ?? ''}
                placeholder={ctrl.label ?? 'Write feedback...'}
                className="mb-textarea"
              />
            );
          }
          if (ctrl.controlType === 'fieldset') {
            return (
              <fieldset key={idx} className="mb-fieldset">
                <legend>{ctrl.label ?? 'Group'}</legend>
                <span>{ctrl.value ?? 'Grouped inputs'}</span>
              </fieldset>
            );
          }
          if (ctrl.controlType === 'progress') {
            return (
              <label key={idx} className="mb-field">
                {ctrl.label && <span className="mb-field-label">{ctrl.label}</span>}
                <progress value={Number(ctrl.value ?? 70)} max={100} className="mb-progress" />
              </label>
            );
          }
          if (ctrl.controlType === 'meter') {
            return (
              <label key={idx} className="mb-field">
                {ctrl.label && <span className="mb-field-label">{ctrl.label}</span>}
                <meter min={0} max={100} value={Number(ctrl.value ?? 65)} className="mb-meter" />
              </label>
            );
          }
          if (ctrl.controlType === 'output') {
            return (
              <div key={idx} className="mb-output-row">
                <span>{ctrl.label ?? 'Result:'}</span>
                <output className="mb-output-val">{ctrl.value ?? '5'}</output>
              </div>
            );
          }
          return (
            <button
              key={idx}
              type="button"
              className={`mb-btn ${ctrl.variant === 'secondary' ? 'is-sec' : 'is-pri'}`}
            >
              {ctrl.label ?? 'Submit'}
            </button>
          );
        })}
      </div>
    );
  }

  if (widget.kind === 'details') {
    return (
      <div className="mb-interactive-stack">
        <details className="mb-details" open={widget.open ?? true}>
          <summary>{widget.summary}</summary>
          <p>{widget.body}</p>
        </details>
        {widget.dialogText && (
          <div className="mb-dialog-mock" role="note">
            <strong>Dialog:</strong> {widget.dialogText}
          </div>
        )}
      </div>
    );
  }

  if (widget.kind === 'graphics') {
    return (
      <div className="mb-graphics-grid">
        {widget.showSvg && (
          <div className="mb-gfx-tile">
            <svg width="34" height="34" viewBox="0 0 40 40" aria-label="SVG circle">
              <circle cx="20" cy="20" r="16" fill="#e8714f" />
            </svg>
            <span>&lt;svg&gt;</span>
          </div>
        )}
        {widget.showPicture && (
          <div className="mb-gfx-tile">
            <img src="/assets/images/card-wide.svg" alt="Picture preview" className="mb-gfx-img" />
            <span>&lt;picture&gt;</span>
          </div>
        )}
        {widget.showCanvas && (
          <div className="mb-gfx-tile mb-canvas-tile">
            <div className="mb-canvas-dots" aria-hidden="true" />
            <span>&lt;canvas&gt;</span>
          </div>
        )}
        {widget.showIframe && (
          <div className="mb-gfx-tile mb-iframe-tile">
            <div className="mb-iframe-bar">mini-frame</div>
            <span>&lt;iframe&gt;</span>
          </div>
        )}
      </div>
    );
  }

  // Visual CSS effects
  if (widget.kind === 'effect') {
    if (widget.effectType === 'spinner') {
      return (
        <div className="mb-effect-center">
          <div className="mb-spinner" aria-hidden="true" />
          <span>{widget.label ?? '@keyframes spin'}</span>
        </div>
      );
    }
    if (widget.effectType === 'glass') {
      return (
        <div className="mb-glass-stage">
          <div className="mb-glass-card">{widget.label ?? 'Frosted Glass'}</div>
        </div>
      );
    }
    if (widget.effectType === 'hexagon') {
      return (
        <div className="mb-effect-center">
          <div className="mb-hex-tile">
            <img src="/assets/images/nature-card.svg" alt="Clipped hexagon" />
          </div>
          <span>{widget.label ?? 'clip-path: polygon()'}</span>
        </div>
      );
    }
    if (widget.effectType === 'gradText') {
      return (
        <div className="mb-effect-center">
          <span className="mb-grad-text">{widget.label ?? 'LOGICLADDER'}</span>
        </div>
      );
    }
    if (widget.effectType === 'flip3d') {
      return (
        <div className="mb-flip-stage">
          <div className="mb-flip-card">{widget.label ?? '3D Perspective Card'}</div>
        </div>
      );
    }
    if (widget.effectType === 'maskFade') {
      return (
        <div className="mb-mask-wrap">
          <img
            src="/assets/images/mountain-hero.svg"
            alt="Alpha mask fade"
            className="mb-mask-img"
          />
          <span className="mb-mask-label">{widget.label ?? 'mask-image fade'}</span>
        </div>
      );
    }
  }

  if (widget.kind === 'webpage') {
    const provClass = (provId?: string) => {
      if (!provId || activeProvenanceId === null) return '';
      return activeProvenanceId === provId ? 'is-prov-match' : 'is-prov-dim';
    };
    const bindProv = (provId?: string) =>
      provId
        ? {
            'data-interactive': 'true',
            onMouseEnter: (e: MouseEvent) => {
              e.stopPropagation();
              onHoverProvenance(provId);
            },
            onMouseLeave: () => onHoverProvenance(null),
            onClick: (e: MouseEvent) => {
              e.stopPropagation();
              onTogglePinProvenance(provId);
            },
          }
        : {};

    return (
      <div className="mb-webpage">
        <header className={`mb-wp-header ${provClass(widget.headerProv)}`} {...bindProv(widget.headerProv)}>
          <span className="mb-wp-brand">{widget.brand}</span>
          {widget.navLinks && widget.navLinks.length > 0 && (
            <nav className="mb-wp-nav" aria-label="Mini webpage navigation">
              {widget.navLinks.map((link) => (
                <span key={link} className="mb-wp-link">
                  {link}
                </span>
              ))}
            </nav>
          )}
        </header>

        {widget.heroTitle && (
          <section className={`mb-wp-hero ${provClass(widget.heroProv)}`} {...bindProv(widget.heroProv)}>
            <div className="mb-wp-hero-title">{widget.heroTitle}</div>
            {widget.heroSubtitle && <div className="mb-wp-hero-sub">{widget.heroSubtitle}</div>}
          </section>
        )}

        {(widget.mainTitle || widget.asideTitle) && (
          <div className={`mb-wp-body ${widget.asideTitle ? 'has-aside' : ''}`}>
            {widget.mainTitle && (
              <main className={`mb-wp-main ${provClass(widget.mainProv)}`} {...bindProv(widget.mainProv)}>
                <div className="mb-wp-tag">&lt;main&gt;</div>
                <div className="mb-wp-section-title">{widget.mainTitle}</div>
                {widget.mainBody && <div className="mb-wp-section-sub">{widget.mainBody}</div>}
              </main>
            )}
            {widget.asideTitle && (
              <aside className={`mb-wp-aside ${provClass(widget.asideProv)}`} {...bindProv(widget.asideProv)}>
                <div className="mb-wp-tag">&lt;aside&gt;</div>
                <div className="mb-wp-section-title">{widget.asideTitle}</div>
                {widget.asideBody && <div className="mb-wp-section-sub">{widget.asideBody}</div>}
              </aside>
            )}
          </div>
        )}

        {widget.footerText && (
          <footer className={`mb-wp-footer ${provClass(widget.footerProv)}`} {...bindProv(widget.footerProv)}>
            <span>&lt;footer&gt;</span>
            <span>{widget.footerText}</span>
          </footer>
        )}
      </div>
    );
  }

  return null;
}

function PreviewElement({
  node,
  liveStyleOverride,
  registerNodeRef,
  activeProvenanceId,
  onHoverProvenance,
  onTogglePinProvenance,
}: {
  node: PreviewNode;
  liveStyleOverride?: Record<string, string | number> | null;
  registerNodeRef: (id: string, el: HTMLDivElement | null) => void;
  activeProvenanceId: string | null;
  onHoverProvenance: (id: string | null) => void;
  onTogglePinProvenance: (id: string | null) => void;
}) {
  const matches = activeProvenanceId !== null && node.provenanceId === activeProvenanceId;
  const dimmed =
    activeProvenanceId !== null &&
    node.provenanceId !== undefined &&
    node.provenanceId !== activeProvenanceId;

  const mergedStyle = {
    ...(node.style ?? {}),
    ...(liveStyleOverride ?? {}),
  } as CSSProperties;

  return (
    <div
      ref={(el) => registerNodeRef(node.id, el)}
      data-interactive="true"
      className={`preview-node ${node.widget ? 'has-widget' : ''} tone-${node.tone ?? 'neutral'} ${
        matches ? 'is-prov-match' : ''
      } ${dimmed ? 'is-prov-dim' : ''}`}
      style={mergedStyle}
      onMouseEnter={(e) => {
        e.stopPropagation();
        if (node.provenanceId) onHoverProvenance(node.provenanceId);
      }}
      onMouseLeave={() => onHoverProvenance(null)}
      onClick={(e) => {
        e.stopPropagation();
        if (node.provenanceId) onTogglePinProvenance(node.provenanceId);
      }}
    >
      {node.widget ? (
        <WidgetRenderer
          widget={node.widget}
          activeProvenanceId={activeProvenanceId}
          onHoverProvenance={onHoverProvenance}
          onTogglePinProvenance={onTogglePinProvenance}
        />
      ) : (
        <>
          <div className="preview-node-head">
            <span className="preview-node-text">{node.text}</span>
            {node.badge && <span className="preview-node-badge">{node.badge}</span>}
          </div>
          {node.subtext && <div className="preview-node-sub">{node.subtext}</div>}
        </>
      )}

      {node.children && node.children.length > 0 && (
        <div className="preview-children">
          {node.children.map((child) => (
            <PreviewElement
              key={child.id}
              node={child}
              liveStyleOverride={null}
              registerNodeRef={registerNodeRef}
              activeProvenanceId={activeProvenanceId}
              onHoverProvenance={onHoverProvenance}
              onTogglePinProvenance={onTogglePinProvenance}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function MockBrowser({
  lessonId,
  stepId,
  preview,
  gridOverlayData,
  liveStyleOverride,
  activeProvenanceId,
  onHoverProvenance,
  onTogglePinProvenance,
}: MockBrowserProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const nodeRefsMap = useRef<Map<string, HTMLDivElement>>(new Map());
  const prevRectsRef = useRef<{ lessonId: string; rects: Map<string, RectSnapshot> }>({
    lessonId,
    rects: new Map(),
  });

  const [ghostRects, setGhostRects] = useState<Array<RectSnapshot & { id: string }>>([]);
  const [showNumbers, setShowNumbers] = useState(true);
  const [showSizes, setShowSizes] = useState(true);
  const [showAreas, setShowAreas] = useState(true);
  const [extendLines, setExtendLines] = useState(false);
  const [computedColPx, setComputedColPx] = useState<number[]>([]);

  const registerNodeRef = (id: string, el: HTMLDivElement | null) => {
    if (el) {
      nodeRefsMap.current.set(id, el);
    } else {
      nodeRefsMap.current.delete(id);
    }
  };

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const vpRect = viewport.getBoundingClientRect();
    const isSameLesson = prevRectsRef.current.lessonId === lessonId;
    const prevMap = isSameLesson ? prevRectsRef.current.rects : new Map<string, RectSnapshot>();
    const nextMap = new Map<string, RectSnapshot>();
    const newGhosts: Array<RectSnapshot & { id: string }> = [];

    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    nodeRefsMap.current.forEach((el, id) => {
      const r = el.getBoundingClientRect();
      const relRect: RectSnapshot = {
        left: r.left - vpRect.left,
        top: r.top - vpRect.top,
        width: r.width,
        height: r.height,
      };
      nextMap.set(id, relRect);

      const prev = prevMap.get(id);
      if (prev && !reducedMotion) {
        const dx = prev.left - relRect.left;
        const dy = prev.top - relRect.top;
        const movedOrResized =
          Math.abs(dx) > 2 ||
          Math.abs(dy) > 2 ||
          Math.abs(prev.width - relRect.width) > 2 ||
          Math.abs(prev.height - relRect.height) > 2;

        if (movedOrResized) {
          newGhosts.push({ id, ...prev });
          if (typeof el.animate === 'function') {
            const sx = relRect.width > 0 ? prev.width / relRect.width : 1;
            const sy = relRect.height > 0 ? prev.height / relRect.height : 1;
            el.animate(
              [
                {
                  transformOrigin: 'top left',
                  transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`,
                },
                {
                  transformOrigin: 'top left',
                  transform: 'translate(0px, 0px) scale(1, 1)',
                },
              ],
              { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
            );
          }
        }
      }
    });

    prevRectsRef.current = { lessonId, rects: nextMap };
    setGhostRects(newGhosts);

    if (newGhosts.length > 0) {
      const timer = window.setTimeout(() => setGhostRects([]), 950);
      return () => window.clearTimeout(timer);
    }
  }, [lessonId, stepId, preview.nodes]);

  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp || !gridOverlayData) {
      setComputedColPx([]);
      return;
    }

    const measure = () => {
      try {
        const raw = window.getComputedStyle(vp).gridTemplateColumns;
        if (raw && raw !== 'none') {
          const parsed = raw
            .split(/\s+/)
            .map((tok) => Math.round(Number.parseFloat(tok)))
            .filter((n) => Number.isFinite(n) && n > 0);
          if (parsed.length > 0) {
            setComputedColPx(parsed);
            return;
          }
        }
      } catch {
        // Fallback when computed grid tracks aren't resolved in jsdom
      }
      const usableW = Math.max(vp.clientWidth - 20, 180);
      const count = gridOverlayData.columnsLabel.length || 1;
      const approx = Math.round(usableW / count);
      setComputedColPx(Array.from({ length: count }, () => approx));
    };

    measure();
  }, [gridOverlayData, stepId]);

  const containerMatches =
    activeProvenanceId !== null && preview.containerProvenanceId === activeProvenanceId;

  const hasGridOverlay = Boolean(gridOverlayData);
  const colCount = gridOverlayData?.columnsLabel.length ?? 0;

  return (
    <div className="browser-wrap">
      <div className={`browser-bubble status-${preview.statusTone}`}>{preview.statusText}</div>

      <div className="browser-frame">
        <div className="browser-chrome">
          <div className="traffic-lights" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="browser-url">{preview.url}</div>
        </div>

        {hasGridOverlay && gridOverlayData && (
          <div
            className="grid-overlay-toggles"
            role="toolbar"
            aria-label="Grid overlay options"
            data-interactive="true"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className={`grid-tog-btn ${showNumbers ? 'is-on' : ''}`}
              aria-pressed={showNumbers}
              onClick={() => setShowNumbers((v) => !v)}
            >
              Numbers
            </button>
            <button
              type="button"
              className={`grid-tog-btn ${showSizes ? 'is-on' : ''}`}
              aria-pressed={showSizes}
              onClick={() => setShowSizes((v) => !v)}
            >
              Sizes
            </button>
            <button
              type="button"
              className={`grid-tog-btn ${showAreas ? 'is-on' : ''}`}
              aria-pressed={showAreas}
              onClick={() => setShowAreas((v) => !v)}
            >
              Areas
            </button>
            <button
              type="button"
              className={`grid-tog-btn ${extendLines ? 'is-on' : ''}`}
              aria-pressed={extendLines}
              onClick={() => setExtendLines((v) => !v)}
            >
              Extend
            </button>
          </div>
        )}

        <div
          ref={viewportRef}
          data-interactive={preview.containerProvenanceId ? 'true' : undefined}
          className={`browser-viewport ${containerMatches ? 'is-prov-match' : ''} ${
            hasGridOverlay ? 'has-grid-overlay' : ''
          }`}
          style={preview.containerStyle as CSSProperties | undefined}
          onMouseEnter={() =>
            preview.containerProvenanceId
              ? onHoverProvenance(preview.containerProvenanceId)
              : undefined
          }
          onMouseLeave={() => onHoverProvenance(null)}
          onClick={() =>
            preview.containerProvenanceId
              ? onTogglePinProvenance(preview.containerProvenanceId)
              : undefined
          }
        >
          {ghostRects.map((g) => (
            <div
              key={`ghost-${g.id}`}
              className="preview-ghost-outline"
              aria-hidden="true"
              style={{
                left: `${g.left}px`,
                top: `${g.top}px`,
                width: `${g.width}px`,
                height: `${g.height}px`,
              }}
            >
              <span>was here</span>
            </div>
          ))}

          {hasGridOverlay && gridOverlayData && (
            <div
              className={`devtools-grid-overlay ${extendLines ? 'is-extended' : ''}`}
              aria-hidden="true"
            >
              {showSizes && (
                <div className="devtools-track-labels">
                  {gridOverlayData.columnsLabel.map((authored, idx) => (
                    <span key={`dt-${idx}`} className="devtools-track-chip">
                      {authored}
                      {computedColPx[idx] ? ` — ${computedColPx[idx]}px` : ''}
                    </span>
                  ))}
                </div>
              )}

              {showNumbers && (
                <div className="devtools-line-numbers">
                  {Array.from({ length: colCount + 1 }, (_, i) => i + 1).map((lineNo) => (
                    <span key={`ln-${lineNo}`} className="devtools-line-badge">
                      {lineNo}
                    </span>
                  ))}
                </div>
              )}

              <div
                className="devtools-grid-lines"
                style={{ gridTemplateColumns: `repeat(${Math.max(colCount, 1)}, 1fr)` }}
              >
                {Array.from({ length: Math.max(colCount, 1) }, (_, idx) => (
                  <div key={`gl-${idx}`} className="devtools-grid-col-guide" />
                ))}
              </div>
            </div>
          )}

          {preview.containerLabel && (
            <div className="browser-container-tag">{preview.containerLabel}</div>
          )}
          {preview.nodes.map((node, idx) => {
            const matchedArea = showAreas && gridOverlayData?.cells[idx]?.areaName;
            const nodeWithArea: PreviewNode = matchedArea
              ? { ...node, badge: node.badge ?? `"${matchedArea}"` }
              : node;
            return (
              <PreviewElement
                key={node.id}
                node={nodeWithArea}
                liveStyleOverride={idx === 0 ? liveStyleOverride : null}
                registerNodeRef={registerNodeRef}
                activeProvenanceId={activeProvenanceId}
                onHoverProvenance={onHoverProvenance}
                onTogglePinProvenance={onTogglePinProvenance}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
