import type { CSSProperties } from 'react';
import { Icon } from '@/components/ui/Elements';
import type { AnatomyShot } from './scenes';

export function AnatomyHeading() {
  return <div className="an-heading" aria-hidden="true">{['Form', 'Funktion', 'Performance'].map(word =>
    <span className="an-title-mask" key={word}><span>{word}<b>.</b></span></span>
  )}</div>;
}

export function AnatomyNav({ shots }: { shots: AnatomyShot[] }) {
  return <nav className="an-nav" aria-label="Fahrzeugdetails">
    {shots.map(({ id, detail }) => detail && <a key={id} href={`#${id}`}>
      <span>{detail.number}</span>{detail.label}
    </a>)}
  </nav>;
}

export function EngineeringPoint({ detail, mobile = false }: { detail: NonNullable<AnatomyShot['detail']>; mobile?: boolean }) {
  const [x, y] = detail.point;
  const [endX, endY] = detail.end;
  const elbow = x + (endX - x) * .68;
  return (
    <div className="an-hotspot" style={{ '--point-x': `${x}%`, '--point-y': `${y}%`, '--end-x': `${endX}%`, '--end-y': `${endY}%` } as CSSProperties}>
      <details>
        <summary aria-label={detail.title}>
          <Icon name="plus" />
        </summary>
        <div className="an-note"><strong>{detail.title}</strong><p>{detail.text}</p></div>
      </details>
      {!mobile && <div className="an-note an-preview" aria-hidden="true"><strong>{detail.title}</strong><p>{detail.text}</p></div>}
      {!mobile && <svg className="an-trace" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path pathLength="1" d={`M${x} ${y} L${elbow} ${endY} H${endX}`} />
      </svg>}
    </div>
  );
}
