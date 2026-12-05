'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { ActionLink } from '@/components/ui/Elements';
import { AnatomyHeading, AnatomyNav, EngineeringPoint } from './AnatomyInterface';
import type { AnatomyShot } from './scenes';

const desktopMotion = '(min-width: 38em) and (min-height: 34em) and (pointer: fine)';
const reducedMotion = '(prefers-reduced-motion: reduce)';

export default function AnatomyExperience({ shots, children }: { shots: AnatomyShot[]; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = root.current;
    if (!section) return;
    const wide = matchMedia(desktopMotion);
    const reduced = matchMedia(reducedMotion);
    let teardown: (() => void) | undefined;
    let generation = 0;
    let observer: IntersectionObserver | undefined;
    let prewarm: (() => void) | undefined;

    function sync() {
      const current = ++generation;
      observer?.disconnect();
      if (prewarm) window.removeEventListener('scroll', prewarm);
      teardown?.();
      teardown = undefined;
      if (!section || reduced.matches) return;
      const start = () => {
        observer?.disconnect();
        void import('./motion').then(({ mountAnatomy }) => {
          if (current === generation) teardown = mountAnatomy(section, shots, wide.matches, current === 1);
        }).catch(() => {
          // The static figures and their anchors are already rendered.
        });
      };

      const anchor = window.location.hash.slice(1);
      const isAnatomyAnchor = anchor === 'anatomie' || shots.some(shot => shot.id === anchor);
      if (wide.matches && !isAnatomyAnchor && !window.location.hash && window.scrollY < 24) {
        prewarm = () => {
          if (window.scrollY < 24) return;
          window.removeEventListener('scroll', prewarm!);
          const box = section.getBoundingClientRect();
          if (box.top < window.innerHeight && box.bottom > 0) start();
          else sync();
        };
        window.addEventListener('scroll', prewarm, { passive: true });
        return;
      }

      const currentBox = section.getBoundingClientRect();
      if (isAnatomyAnchor || currentBox.top < window.innerHeight - 80 && currentBox.bottom > 0) {
        start();
      } else {
        observer = new IntersectionObserver(entries => {
          if (entries.some(entry => entry.isIntersecting)) start();
        }, { rootMargin: '0px 0px -80px' });
        observer.observe(section);
      }
    }

    wide.addEventListener('change', sync);
    reduced.addEventListener('change', sync);
    sync();
    return () => {
      generation++;
      observer?.disconnect();
      if (prewarm) window.removeEventListener('scroll', prewarm);
      teardown?.();
      wide.removeEventListener('change', sync);
      reduced.removeEventListener('change', sync);
    };
  }, [shots]);

  return (
    <section className="ce-anatomy" id="anatomie" aria-labelledby="anatomy-title" ref={root} tabIndex={-1}>
      <h2 className="ce-visually-hidden" id="anatomy-title">Form. Funktion. Performance.</h2>
      {children}
      <div className="an-screen" hidden>
        <div className="an-art">
          {shots.map(shot => <div className="an-shot" data-shot={shot.id} key={shot.id} inert>
            <div className="an-camera-placement">
              <div className="an-camera" style={{ '--camera-origin': shot.camera.origin, '--light-x': `${shot.camera.focus[0]}%`, '--light-y': `${shot.camera.focus[1]}%` } as CSSProperties}>
                <div className="an-image" />
                <div className="an-light" aria-hidden="true" />
                {shot.detail && <EngineeringPoint detail={shot.detail} />}
              </div>
            </div>
            <p className="an-image-error" hidden>Aufnahme nicht verfügbar.</p>
          </div>)}
          <div className="an-atmosphere" aria-hidden="true" />
        </div>
        <div className="an-overlay hs-container">
          <div className="an-copies">
            {shots.map((shot, index) => <div className="an-copy" data-copy={shot.id} key={shot.id} hidden={index !== 0}>
              {index === 0 ? <><p className="an-kicker">Anatomie</p><AnatomyHeading /></> : <>
                {shot.detail && <p className="an-kicker">{shot.detail.number} / {shot.detail.label}</p>}
                <h3>{shot.title}<span>.</span></h3>
                {shot.subtitle && <p className="an-subtitle">{shot.subtitle}</p>}
              </>}
            </div>)}
          </div>
          <ActionLink className="an-exit" href="#veredelung">Weiter zur Veredelung</ActionLink>
          <div className="an-dock">
            <div className="an-progress" aria-hidden="true"><span>ANATOMIE</span><span className="an-count">00 / {String(shots.length - 1).padStart(2, '0')}</span><i /></div>
            <AnatomyNav shots={shots} />
          </div>
        </div>
      </div>
    </section>
  );
}
