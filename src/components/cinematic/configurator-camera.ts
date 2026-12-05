import { gsap } from 'gsap';
import { bindCamera, createCameraTimeline, settleCamera } from './camera-engine';

const reducedMotion = '(prefers-reduced-motion: reduce)';
const desktopCamera = '(min-width: 62.5em) and (min-height: 45em) and (pointer: fine)';

export function startConfiguratorCamera(stage: HTMLElement) {
  const section = stage.closest('.ce-config')!;
  const camera = stage.querySelector<HTMLElement>('.ce-config-camera')!;
  const arrival = stage.querySelector('.ce-config-arrival');
  const shade = stage.querySelector('.ce-config-exit-shade');
  const media = gsap.matchMedia();

  media.add({ desktop: desktopCamera, motion: '(prefers-reduced-motion: no-preference)' }, context => {
    if (!context.conditions?.motion) return;
    const desktop = Boolean(context.conditions.desktop);
    const frame = { zoom: 1 };
    const timeline = createCameraTimeline()
      .fromTo(arrival, { opacity: desktop ? .61 : .32 }, { opacity: 0, duration: .32 }, 0)
      .to(frame, { zoom: desktop ? 1.048 : 1.022, duration: .50 }, .06)
      .to(shade, { opacity: desktop ? .61 : .35, duration: .23 }, .77);

    function render() {
      if (!stage.hasAttribute('data-config-operated')) camera.style.scale = String(frame.zoom);
    }

    timeline.eventCallback('onUpdate', render);
    const trigger = bindCamera(timeline, {
      trigger: section,
      start: 'top 88%',
      end: 'bottom 13%',
    }, desktop ? 'desktop' : 'touch');
    settleCamera(trigger);
    render();

    return () => { camera.style.removeProperty('scale'); };
  }, stage);

  return () => media.revert();
}

export function startPaintReveal(
  stage: HTMLElement,
  outgoing: HTMLElement,
  incoming: HTMLElement,
  changesAngle: boolean,
  complete: () => void,
) {
  const light = stage.querySelector('.ce-config-paint-light');
  const desktop = window.matchMedia(desktopCamera).matches;
  const preference = window.matchMedia(reducedMotion);
  const duration = desktop ? 1.24 : .66;
  const timeline = createCameraTimeline();

  timeline.eventCallback('onComplete', complete);

  if (changesAngle) {
    // Separate exposures for genuinely different photographed perspectives.
    timeline.fromTo(outgoing, { opacity: 1 }, { opacity: 0, duration: duration * .36, ease: 'sine.in' }, 0)
      .fromTo(incoming, { opacity: 0 }, { opacity: 1, duration: duration * .64, ease: 'sine.out' }, duration * .36);
  } else {
    timeline.fromTo(incoming, { clipPath: 'inset(0 100% 0 0)' }, {
      clipPath: 'inset(0 0% 0 0)', duration: duration * .89,
    }, duration * .11)
      .set(incoming, { opacity: 1 }, duration * .11)
      .fromTo(light, { xPercent: -45 }, {
        xPercent: 745, duration: duration * .89,
      }, duration * .11)
      .fromTo(light, { opacity: 0 }, { opacity: .63, duration: duration * .23 }, 0)
      .to(light, { opacity: 0, duration: duration * .30 }, duration * .70);
  }

  const skipMotion = (event: MediaQueryListEvent) => { if (event.matches) timeline.progress(1); };
  preference.addEventListener('change', skipMotion);
  if (preference.matches) timeline.progress(1);
  else timeline.play();

  return {
    accelerate() {
      // Only the already visible transition can finish. Waiting requests are replaced on selection.
      timeline.timeScale(Math.max(1, (timeline.duration() - timeline.time()) / .16));
    },
    stop() {
      preference.removeEventListener('change', skipMotion);
      timeline.kill();
      outgoing.style.removeProperty('opacity');
      incoming.style.removeProperty('opacity');
      incoming.style.removeProperty('clip-path');
      if (light instanceof HTMLElement) {
        light.style.removeProperty('opacity');
        gsap.set(light, { clearProps: 'transform' });
      }
    },
  };
}
