import type { CSSProperties } from 'react';
import { ActionLink } from '@/components/ui/Elements';
import ResponsivePhoto from '@/components/ui/ResponsivePhoto';
import { AnatomyHeading, AnatomyNav, EngineeringPoint } from './anatomy/AnatomyInterface';
import AnatomyExperience from './anatomy/AnatomyExperience';
import { anatomyShots } from './anatomy/scenes';
import './anatomy/anatomy.css';

export default function Anatomy() {
  return (
    <AnatomyExperience shots={anatomyShots}>
      <div className="an-stills hs-container">
        <header className="an-stills-intro">
          <p className="an-kicker">Anatomie</p>
          <AnatomyHeading />
          <AnatomyNav shots={anatomyShots} />
        </header>
        <ol className="an-stills-list" role="list">
          {anatomyShots.slice(1).map(shot => (
            <li className="an-still" id={shot.id} key={shot.id}>
              <div className="an-still-copy">
                {shot.detail && <p className="an-kicker">{shot.detail.number} / {shot.detail.label}</p>}
                <h3>{shot.title}<span>.</span></h3>
                {shot.subtitle && <p>{shot.subtitle}</p>}
              </div>
              <figure className="an-still-photo" style={{ '--mobile-origin': shot.mobile.origin } as CSSProperties}>
                <div className="an-still-plane">
                  <ResponsivePhoto id={shot.photo} sizes="(max-width: 900px) 92vw, (min-width: 1750px) 1100px, 65vw" />
                  {shot.detail && <EngineeringPoint detail={shot.detail} mobile />}
                </div>
                {shot.detail && <figcaption>{shot.detail.title}<span>{shot.detail.text}</span></figcaption>}
              </figure>
            </li>
          ))}
        </ol>
        <ActionLink href="#veredelung">Weiter zur Veredelung</ActionLink>
      </div>
    </AnatomyExperience>
  );
}
