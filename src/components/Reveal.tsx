import type { CSSProperties, ElementType, ReactNode } from 'react';
import { useInView } from '../hooks/useInView';

interface Props {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  delay?: number;
  blur?: boolean;
  id?: string;
}

/** Fait apparaître son contenu lorsqu'il entre dans la fenêtre. */
export function Reveal({ as: Tag = 'div', children, className = '', delay = 0, blur = false, id }: Props) {
  const [ref, inView] = useInView<HTMLElement>();
  return (
    <Tag
      ref={ref}
      id={id}
      className={`reveal ${blur ? 'reveal--blur' : ''} ${inView ? 'is-in' : ''} ${className}`}
      style={{ '--delay': `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  );
}
