import type { CSSProperties } from 'react';
import type { BrowserPreview, PreviewNode } from '../data/types';

interface MockBrowserProps {
  preview: BrowserPreview;
  activeProvenanceId: string | null;
  onHoverProvenance: (id: string | null) => void;
  onTogglePinProvenance: (id: string | null) => void;
}

function PreviewElement({
  node,
  activeProvenanceId,
  onHoverProvenance,
  onTogglePinProvenance,
}: {
  node: PreviewNode;
  activeProvenanceId: string | null;
  onHoverProvenance: (id: string | null) => void;
  onTogglePinProvenance: (id: string | null) => void;
}) {
  const matches = activeProvenanceId !== null && node.provenanceId === activeProvenanceId;
  const dimmed =
    activeProvenanceId !== null &&
    node.provenanceId !== undefined &&
    node.provenanceId !== activeProvenanceId;

  return (
    <div
      data-interactive="true"
      className={`preview-node tone-${node.tone ?? 'neutral'} ${matches ? 'is-prov-match' : ''} ${
        dimmed ? 'is-prov-dim' : ''
      }`}
      style={node.style as CSSProperties | undefined}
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
      <div className="preview-node-head">
        <span className="preview-node-text">{node.text}</span>
        {node.badge && <span className="preview-node-badge">{node.badge}</span>}
      </div>
      {node.subtext && <div className="preview-node-sub">{node.subtext}</div>}

      {node.children && node.children.length > 0 && (
        <div className="preview-children">
          {node.children.map((child) => (
            <PreviewElement
              key={child.id}
              node={child}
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
  preview,
  activeProvenanceId,
  onHoverProvenance,
  onTogglePinProvenance,
}: MockBrowserProps) {
  const containerMatches =
    activeProvenanceId !== null && preview.containerProvenanceId === activeProvenanceId;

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

        <div
          data-interactive={preview.containerProvenanceId ? 'true' : undefined}
          className={`browser-viewport ${containerMatches ? 'is-prov-match' : ''}`}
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
          {preview.containerLabel && (
            <div className="browser-container-tag">{preview.containerLabel}</div>
          )}
          {preview.nodes.map((node) => (
            <PreviewElement
              key={node.id}
              node={node}
              activeProvenanceId={activeProvenanceId}
              onHoverProvenance={onHoverProvenance}
              onTogglePinProvenance={onTogglePinProvenance}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
