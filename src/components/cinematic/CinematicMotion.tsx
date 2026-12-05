'use client';

import { useEffect, useRef, type ReactNode } from 'react';

function canPlayIntro() {
  return !window.location.hash && window.scrollY < 48 &&
    document.visibilityState === 'visible' && performance.now() < 1400;
}

export default function CinematicMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element) return;

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const desktop = window.matchMedia('(min-width: 901px) and (min-height: 640px)');
    let stopIntro: (() => void) | undefined;
    let stopHeroCamera: (() => void) | undefined;
    let stopScroll: (() => void) | undefined;
    let active = true;
    let scrollGeneration = 0;

    const hero = element.querySelector<HTMLElement>('.ce-hero');
    const heroPhoto = hero?.querySelector<HTMLImageElement>('.ce-hero-art img');
    const heroFallback = hero?.querySelector<HTMLElement>('.ce-hero-fallback');
    const showHeroFallback = () => {
      if (!heroPhoto || !heroFallback) return;
      heroPhoto.hidden = true;
      heroFallback.hidden = false;
      stopIntro?.();
      stopHeroCamera?.();
    };

    heroPhoto?.addEventListener('error', showHeroFallback);
    if (heroPhoto?.complete && !heroPhoto.naturalWidth) showHeroFallback();

    const interruptIntro = () => { if (window.scrollY > 24) stopIntro?.(); };
    window.addEventListener('scroll', interruptIntro, { passive: true });

    if (hero && heroPhoto && !heroPhoto.hidden) {
      void heroPhoto.decode().then(async () => {
        if (!active || heroPhoto.hidden) return;
        const { startHeroCamera } = await import('./hero-camera');
        if (!active || heroPhoto.hidden) return;
        stopHeroCamera = startHeroCamera(hero, heroPhoto);
        if (!motionPreference.matches && canPlayIntro()) {
          const { startCinematicIntro } = await import('./cinematic-intro');
          if (active && !heroPhoto.hidden && !motionPreference.matches && canPlayIntro()) {
            stopIntro = startCinematicIntro(hero);
          }
        }
      }).catch(() => {
        // The approved photograph and links remain usable without enhancement.
      });
    }

    let stopWorkshop: (() => void) | undefined;
    const workshop = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      workshop.disconnect();
      void import('./workshop-camera').then(({ startWorkshopCameras }) => {
        if (active) stopWorkshop = startWorkshopCameras(element);
      }).catch(() => {
        // Atelier, Finale and the project link work from the static layout.
      });
    }, { rootMargin: '620px 0px' });
    for (const chapter of element.querySelectorAll('.ce-atelier, .ce-finale, .ce-contact')) workshop.observe(chapter);

    async function updateScroll() {
      const current = ++scrollGeneration;
      stopScroll?.();
      stopScroll = undefined;
      if (motionPreference.matches || !desktop.matches || !element) return;

      try {
        const { startCinematicScroll } = await import('./cinematic-motion');
        if (current === scrollGeneration) stopScroll = startCinematicScroll(element);
      } catch {
        // The section layout and anchors work without scroll effects.
      }
    }

    function updatePreference() {
      if (motionPreference.matches) stopIntro?.();
      void updateScroll();
    }

    desktop.addEventListener('change', updateScroll);
    motionPreference.addEventListener('change', updatePreference);
    void updateScroll();

    return () => {
      active = false;
      scrollGeneration++;
      heroPhoto?.removeEventListener('error', showHeroFallback);
      window.removeEventListener('scroll', interruptIntro);
      stopHeroCamera?.();
      desktop.removeEventListener('change', updateScroll);
      motionPreference.removeEventListener('change', updatePreference);
      stopIntro?.();
      stopScroll?.();
      workshop.disconnect();
      stopWorkshop?.();
    };
  }, []);

  return <main ref={root} id="inhalt" tabIndex={-1}>{children}</main>;
}
