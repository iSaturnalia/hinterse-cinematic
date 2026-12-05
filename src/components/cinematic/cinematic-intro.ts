import { gsap } from 'gsap';

let played = false;

export function startCinematicIntro(hero: HTMLElement) {
  if (played) return () => {};
  played = true;
  const context = gsap.context(() => {
    const mark = hero.querySelector('.ce-hero-mark');
    const strokes = hero.querySelectorAll('.ce-hero-mark path');
    const timeline = gsap.timeline({ defaults: { ease: 'power2.out' } });

    timeline
      .set('.ce-hero-veil', { opacity: 1 })
      .fromTo(mark, { opacity: 0 }, { opacity: 1, duration: 0.18 }, 0)
      .from(strokes, { x: -7, opacity: 0, duration: 0.22, stagger: 0.045 }, 0)
      .to(mark, { opacity: 0, duration: 0.25 }, 0.38)
      .to('.ce-hero-veil', { opacity: 0.58, duration: 0.38 }, 0.32)
      .fromTo('.ce-hero-light-mask', { opacity: 0 }, { opacity: 0.73, duration: 0.3 }, 0.56)
      .to('.ce-hero-veil', { opacity: 0, duration: 0.42 }, 0.59)
      .to('.ce-hero-light-mask', { opacity: 0, duration: 0.66 }, 0.82)
      .from('.ce-hero-content', { opacity: .8, duration: .48 }, .67);
  }, hero);

  return () => context.revert();
}
