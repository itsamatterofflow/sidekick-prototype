// Entity view of the task page: spider diagram on a dotted canvas plus the tools at the
// bottom right (4395:1301325). Entity states come from 8912:715990: blue outline + count when
// its comment is showing in the panel, gray when it isn't, light halo when selected.
// Tools: select, properties panel (disabled in Figma), pan, comment on an entity, show/hide
// all comments (5503:451319), full screen, fit, zoom.
// Props: diagram, meta ({ project, organization, date }), counts ({ [entityId]: n }),
// shownIds (Set), selectedId, onSelect(id), commenting (bool), onCommenting(bool), canComment,
// markers (bool), onMarkers(bool), wide (bool), onWide(bool).
import { useCallback, useEffect, useRef, useState } from 'react';
import Icon from '../../../components/Icon/Icon.jsx';

const W = 701;
const H = 760;
const CX = 350;
const CY = 376;
const R = 290;
const MIN = 0.5;
const MAX = 2;

function layout(nodes) {
  // First node sits one step left of 12 o'clock, like "Initiate Track".
  return nodes.map((n, i) => {
    const a = ((i - 1) * 2 * Math.PI) / nodes.length;
    return { ...n, x: CX + R * Math.sin(a), y: CY - R * Math.cos(a) };
  });
}

// Where the line from the center meets the node's box (so the arrow head is visible).
function edgePoint({ x, y }) {
  const dx = CX - x;
  const dy = CY - y;
  const k = Math.min(43 / Math.abs(dx || 0.001), 21 / Math.abs(dy || 0.001));
  return [x + dx * k, y + dy * k];
}

function Tool({ icon, label, active, className = '', children, ...rest }) {
  return (
    <button
      type="button"
      className={`dg-tool ${active ? 'dg-tool--on' : ''} ${className}`}
      aria-label={label}
      data-tip={label}
      {...rest}
    >
      {children || <Icon name={icon} size={24} />}
    </button>
  );
}

export default function DiagramView({
  diagram,
  meta,
  counts,
  shownIds,
  selectedId,
  onSelect,
  commenting,
  onCommenting,
  canComment,
  markers,
  onMarkers,
  wide,
  onWide,
}) {
  const ref = useRef(null);
  const drag = useRef(null);
  const [panMode, setPanMode] = useState(false);
  const [view, setView] = useState({ scale: 1, x: 0, y: 0 });

  const fit = useCallback(() => {
    const { clientWidth: w, clientHeight: h } = ref.current;
    const scale = Math.max(MIN, Math.min(1, (w - 32) / W, (h - 32) / H));
    setView({ scale, x: 0, y: 0 });
  }, []);
  // Fit on load and when the space changes (window, full screen).
  useEffect(() => {
    const o = new ResizeObserver(fit);
    o.observe(ref.current);
    return () => o.disconnect();
  }, [fit]);

  const zoom = (scale) =>
    setView((v) => ({ ...v, scale: Math.max(MIN, Math.min(MAX, Math.round(scale * 20) / 20)) }));

  const nodes = layout(diagram.nodes);
  const entity = (n) => {
    const count = counts[n.id] || 0;
    const linked = markers && count > 0;
    const cls = [
      'dg-node',
      linked && 'dg-node--linked',
      linked && shownIds.has(n.id) && 'dg-node--shown',
      selectedId === n.id && 'dg-node--selected',
    ]
      .filter(Boolean)
      .join(' ');
    return (
      <button
        key={n.id}
        type="button"
        className={cls}
        style={{ left: n.x, top: n.y }}
        aria-pressed={selectedId === n.id}
        aria-label={`${n.label}, ${count === 1 ? '1 comment' : `${count} comments`}`}
        title={n.label}
        onClick={() => onSelect(n.id)}
      >
        <span className="dg-node__box">
          <span className="dg-node__label">{n.label}</span>
        </span>
        {linked && (
          <span className="dg-node__count" aria-hidden="true">
            {count}
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="dg" ref={ref}>
      {/* Pointer-only panning; zoom, fit and tabbing to entities work from the keyboard. */}
      <div
        className={`dg__canvas ${panMode ? 'dg__canvas--pan' : ''} ${commenting ? 'dg__canvas--comment' : ''}`}
        onPointerDown={(e) => {
          if (!panMode) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX - view.x, y: e.clientY - view.y };
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const { x, y } = drag.current;
          setView((v) => ({ ...v, x: e.clientX - x, y: e.clientY - y }));
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        <div
          className="dg__sheet"
          role="group"
          aria-label={`Diagram: ${diagram.title}`}
          style={{
            width: W,
            height: H,
            transform: `translate(-50%, -50%) translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
          }}
        >
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
            <defs>
              <marker
                id="dg-arrow"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="9"
                markerHeight="9"
                orient="auto"
              >
                <path d="M0 0L10 5L0 10Z" className="dg__fill" />
              </marker>
            </defs>
            <rect x="9" y="9" width="682" height="742" className="dg__frame" />
            <path d="M9 32H190L204 18V9" className="dg__line" />
            <path d="M9 706H691V751H9Z" className="dg__foot" />
            <path d="M236 706V751M464 706V751" className="dg__line" />
            {nodes.map((n) => {
              const [x, y] = edgePoint(n);
              return (
                <line
                  key={n.id}
                  x1={CX}
                  y1={CY}
                  x2={x}
                  y2={y}
                  className="dg__edge"
                  markerEnd="url(#dg-arrow)"
                />
              );
            })}
          </svg>
          <span className="dg__title">spider {diagram.title}</span>
          {[
            ['Project:', meta.project, 9, 227],
            ['Organization:', meta.organization, 236, 228],
            ['Date:', meta.date, 464, 227],
          ].map(([label, value, left, width]) => (
            <span key={label} className="dg__meta" style={{ left, width }}>
              {label}
              <span>{value}</span>
            </span>
          ))}
          {entity({ ...diagram.center, x: CX, y: CY })}
          {nodes.map(entity)}
        </div>
      </div>

      <div className="dg__tools" role="toolbar" aria-label="Diagram tools">
        <Tool
          icon="cursor"
          label="Select"
          active={!panMode && !commenting}
          aria-pressed={!panMode && !commenting}
          onClick={() => {
            setPanMode(false);
            onCommenting(false);
          }}
        />
        <Tool icon="panel" label="Side panel" className="dg-tool--optional" disabled />
        <Tool
          icon="hand"
          label="Pan"
          active={panMode}
          aria-pressed={panMode}
          onClick={() => {
            setPanMode(!panMode);
            onCommenting(false);
          }}
        />
        <Tool
          icon="comment-add"
          label="Comment on an entity"
          active={commenting}
          aria-pressed={commenting}
          disabled={!canComment}
          onClick={() => {
            setPanMode(false);
            onCommenting(!commenting);
          }}
        />
        <span className="dg__gap" />
        <Tool
          label={markers ? 'Hide All Comments' : 'Show All Comments'}
          onClick={() => onMarkers(!markers)}
        >
          <span className={markers ? 'dg-slash' : ''}>
            <Icon name="comments" size={24} />
          </span>
        </Tool>
        <span className="dg__gap" />
        <Tool
          icon={wide ? 'minimize' : 'maximize'}
          label={wide ? 'Show comments panel' : 'Full screen'}
          onClick={() => onWide(!wide)}
        />
        <Tool icon="zoom-fit" label="Zoom to fit" onClick={fit} />
        <div className="dg-zoom">
          <button
            type="button"
            aria-label="Zoom in"
            disabled={view.scale >= MAX}
            onClick={() => zoom(view.scale + 0.1)}
          >
            <Icon name="add" size={24} />
          </button>
          <input
            type="range"
            aria-label="Zoom"
            aria-valuetext={`${Math.round(view.scale * 100)}%`}
            min={MIN}
            max={MAX}
            step="0.05"
            value={view.scale}
            style={{ '--fill': `${((view.scale - MIN) / (MAX - MIN)) * 100}%` }}
            onChange={(e) => zoom(Number(e.target.value))}
          />
          <button
            type="button"
            aria-label="Zoom out"
            disabled={view.scale <= MIN}
            onClick={() => zoom(view.scale - 0.1)}
          >
            <Icon name="subtract" size={24} />
          </button>
        </div>
      </div>
    </div>
  );
}
