import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { VOICES, type ThoughtNode } from '../data/interactions';

const COLUMNS: ThoughtNode['kind'][] = ['stimulus', 'sensation', 'pensee', 'question', 'reste'];
const COLUMN_LABELS: Record<ThoughtNode['kind'], string> = {
  stimulus: 'Le stimulus',
  sensation: 'Ce qui est perçu',
  pensee: 'La pensée',
  question: 'Les ramifications',
  reste: 'Ce qui reste',
};

interface Line {
  id: string;
  d: string;
  color: string;
}

/**
 * Arborescence de pensées : un stimulus se ramifie en perceptions, pensées,
 * questions. Les nœuds apparaissent un à un ; les liens sont tracés en SVG
 * à partir de la position réelle des éléments (bureau comme mobile).
 */
export function ThoughtTree({ nodes, playKey, instant }: { nodes: ThoughtNode[]; playKey: string; instant: boolean }) {
  const box = useRef<HTMLDivElement | null>(null);
  const refs = useRef<Record<string, HTMLElement | null>>({});
  const [shown, setShown] = useState(instant ? nodes.length : 0);
  const [lines, setLines] = useState<Line[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });

  // Ordre d'apparition : colonne par colonne
  const ordered = COLUMNS.flatMap((c) => nodes.filter((n) => n.kind === c));
  const rank = Object.fromEntries(ordered.map((n, i) => [n.id, i]));

  useEffect(() => {
    if (instant) {
      setShown(nodes.length);
      return;
    }
    setShown(0);
    let i = 0;
    const t = setInterval(() => {
      i += 1;
      setShown(i);
      if (i >= nodes.length) clearInterval(t);
    }, 340);
    return () => clearInterval(t);
  }, [playKey, instant, nodes.length]);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const compute = () => {
      const b = el.getBoundingClientRect();
      setSize({ w: b.width, h: b.height });
      const next: Line[] = [];
      for (const n of nodes) {
        if (!n.parent) continue;
        const a = refs.current[n.parent];
        const c = refs.current[n.id];
        if (!a || !c) continue;
        const ra = a.getBoundingClientRect();
        const rc = c.getBoundingClientRect();
        const horizontal = rc.left >= ra.right - 4;
        let d: string;
        if (horizontal) {
          const x1 = ra.right - b.left;
          const y1 = ra.top + ra.height / 2 - b.top;
          const x2 = rc.left - b.left;
          const y2 = rc.top + rc.height / 2 - b.top;
          const mx = (x1 + x2) / 2;
          d = `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`;
        } else {
          const x1 = ra.left + ra.width / 2 - b.left;
          const y1 = ra.bottom - b.top;
          const x2 = rc.left + rc.width / 2 - b.left;
          const y2 = rc.top - b.top;
          const my = (y1 + y2) / 2;
          d = `M${x1},${y1} C${x1},${my} ${x2},${my} ${x2},${y2}`;
        }
        next.push({ id: n.id, d, color: n.voice ? VOICES[n.voice].color : 'currentColor' });
      }
      setLines(next);
    };
    compute();
    const ro = new ResizeObserver(compute);
    ro.observe(el);
    return () => ro.disconnect();
  }, [nodes, playKey]);

  return (
    <div className="tree" ref={box}>
      <svg className="tree__lines" width={size.w} height={size.h} aria-hidden="true">
        {lines.map((l) => (
          <path
            key={`${playKey}-${l.id}`}
            d={l.d}
            stroke={l.color}
            className={rank[l.id] < shown ? 'is-on' : ''}
            pathLength={1}
          />
        ))}
      </svg>
      {COLUMNS.map((col) => {
        const items = nodes.filter((n) => n.kind === col);
        if (!items.length) return null;
        return (
          <div className={`tree__col tree__col--${col}`} key={col}>
            <span className="tree__label ui" aria-hidden="true">
              {COLUMN_LABELS[col]}
            </span>
            <ul>
              {items.map((n) => (
                <li
                  key={n.id}
                  ref={(el) => {
                    refs.current[n.id] = el;
                  }}
                  className={`tree__node tree__node--${n.kind} ${rank[n.id] < shown ? 'is-on' : ''}`}
                  style={{ '--c': n.voice ? VOICES[n.voice].color : 'var(--fg)' } as CSSProperties}
                >
                  {n.voice && <span className="tree__dot" title={VOICES[n.voice].name} aria-hidden="true" />}
                  {n.text}
                  {n.voice && <span className="sr-only"> (voix : {VOICES[n.voice].name})</span>}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
