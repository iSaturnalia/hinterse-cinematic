import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { bindCamera, createCameraTimeline, settleCamera } from './camera-engine';

const wideCamera = '(min-width: 62.5em) and (min-height: 40em) and (pointer: fine)';
const reducedMotion = '(prefers-reduced-motion: reduce)';

function resizeRunway(hero: HTMLElement, enabled: boolean) {
  const end = hero.getBoundingClientRect().bottom;
  const anchorId = window.location.hash.slice(1);
  const anchor = anchorId && document.getElementById(anchorId);
  const anchored = anchor && Math.abs(anchor.getBoundingClientRect().top) < 3 ? anchor : undefined;
  if (enabled) hero.dataset.camera = 'desktop';
  else delete hero.dataset.camera;
  const difference = hero.getBoundingClientRect().bottom - end;
  if (end <= 0 && Math.abs(difference) > 1) {
    window.scrollBy({ top: difference, behavior: 'instant' });
    if (anchored) {
      // Refresh may restore the old scroll offset while the media conditions change.
      requestAnimationFrame(() => {
        if (window.location.hash.slice(1) !== anchorId) return;
        const remaining = anchored.getBoundingClientRect().top;
        if (Math.abs(remaining) > 2) window.scrollBy({ top: remaining, behavior: 'instant' });
      });
    }
  }
}

export function startHeroCamera(hero: HTMLElement, photo: HTMLImageElement) {
  const media = gsap.matchMedia();
  const stage = hero.querySelector('.ce-hero-stage');
  const copy = hero.querySelector('.ce-hero-copy');
  const caption = hero.querySelector('.ce-hero-caption');

  media.add({ desktop: wideCamera, reduced: reducedMotion, motion: '(prefers-reduced-motion: no-preference)' }, context => {
    const { desktop, reduced } = context.conditions!;
    if (reduced) return;
    if (desktop) resizeRunway(hero, true);
    else hero.dataset.camera = 'touch';

    const camera = createCameraTimeline();
    if (desktop) {
      // The stage overlaps the start of Anatomy while the outgoing exposure fades.
      camera.fromTo(photo, { scale: 1, xPercent: 0, yPercent: 0 }, {
        scale: 1.24, xPercent: -10, yPercent: -1.5, duration: .64,
      }, .19)
        .to(copy, { y: -18, opacity: 0, duration: .46 }, .28)
        .to(caption, { opacity: 0, duration: .36 }, .34)
        .to(photo, { opacity: .14, duration: .11, ease: 'sine.in' }, .76)
        .to(stage, { opacity: 0, duration: .17 }, .83);
      camera.eventCallback('onUpdate', () => {
        hero.toggleAttribute('data-handoff', camera.progress() >= .65);
      });
    } else {
      camera.fromTo(photo, { scale: 1, xPercent: 0 }, {
        scale: 1.05, xPercent: -1.4, duration: .74,
      }, .26);
    }

    const trigger = bindCamera(camera, {
      trigger: hero, start: desktop ? 'top top' : 'clamp(top -15%)',
      end: desktop ? 'bottom top' : 'bottom 12%',
    }, desktop ? 'desktop' : 'touch');
    ScrollTrigger.refresh();
    settleCamera(trigger);

    return () => {
      hero.removeAttribute('data-handoff');
      resizeRunway(hero, false);
      ScrollTrigger.refresh();
    };
  }, hero);

  return () => media.revert();
}
