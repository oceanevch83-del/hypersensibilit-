import { useState } from 'react';
import { IMAGES, type ImageKey } from '../data/images';

interface Props {
  image: ImageKey;
  className?: string;
  caption?: string;
  priority?: boolean;
  credit?: boolean;
}

/** Image documentée : texte alternatif, légende et crédit systématiques. */
export function Figure({ image, className = '', caption, priority = false, credit = true }: Props) {
  const img = IMAGES[image];
  const [failed, setFailed] = useState(false);
  return (
    <figure className={`fig ${className}`}>
      <div className="fig__frame">
        {failed ? (
          <div className="fig__fallback" role="img" aria-label={img.alt}>
            <span>{img.title}</span>
          </div>
        ) : (
          <img
            src={img.src}
            alt={img.alt}
            width={img.width}
            height={img.height}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            onError={() => setFailed(true)}
            style={img.position ? { objectPosition: img.position } : undefined}
          />
        )}
      </div>
      {(caption || credit) && (
        <figcaption className="fig__cap">
          {caption && <span className="fig__caption">{caption}</span>}
          {credit && (
            <span className="fig__credit">
              <em>{img.title}</em>, {img.author}
              {img.date ? `, ${img.date}` : ''}. {img.license} —{' '}
              <a href={img.sourceUrl} target="_blank" rel="noopener noreferrer">
                source
              </a>
            </span>
          )}
        </figcaption>
      )}
    </figure>
  );
}
