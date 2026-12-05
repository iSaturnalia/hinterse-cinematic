import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function createCameraTimeline() {
  return gsap.timeline({ paused: true, defaults: { ease: 'sine.inOut' } });
}

// Settling time belongs to the camera. The page keeps its native scroll position.
export const cameraScrub = { desktop: 1.6, touch: .28 } as const;

export function bindCamera(timeline: gsap.core.Timeline, options: ScrollTrigger.Vars, profile: keyof typeof cameraScrub) {
  return ScrollTrigger.create({ ...options, animation: timeline, scrub: cameraScrub[profile] });
}

export function shotPhases(start: number, end: number) {
  const approach = (end - start) * .25;
  return { approach, hold: (end - start) * .5, departure: approach };
}

export function settleCamera(trigger: ScrollTrigger) {
  ScrollTrigger.update();
  trigger.getTween()?.progress(1);
  trigger.animation?.totalProgress(trigger.progress);
}
