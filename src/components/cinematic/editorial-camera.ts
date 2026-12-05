import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { bindCamera, createCameraTimeline, settleCamera } from './camera-engine';
import { renderComparisonSplit } from './comparison-state';

const galleryShots = [
  { origin: '60% 48%', scale: 1.055, x: -1.15, y: .4, light: '48% 54%', exposure: .16 },
  { origin: '41% 52%', scale: 1.085, x: 1.15, y: -.6, light: '38% 59%', exposure: .24 },
  { origin: '53% 55%', scale: 1.065, x: -1.25, y: -.5, light: '43% 53%', exposure: .19 },
  { origin: '68% 47%', scale: 1.045, x: -.65, y: .55, light: '62% 56%', exposure: .14 },
];

function mountComparison(section: HTMLElement) {
  const stage = section.querySelector<HTMLElement>('.ce-comparison-stage')!;
  const input = stage.querySelector<HTMLInputElement>('.ce-comparison-range')!;
  const arrival = stage.querySelector('.ce-comparison-arrival');
  const frame = { split: 100, scale: 1.07, truck: 0, light: 0 };
  const initialValue = input.valueAsNumber;

  const context = gsap.context(() => {
    const timeline = createCameraTimeline();
    const renderFrame = () => {
      if (stage.hasAttribute('data-comparison-manual') || input.disabled) return;
      renderComparisonSplit(stage, input, Math.round(frame.split));
      stage.style.setProperty('--comparison-zoom', String(frame.scale));
      stage.style.setProperty('--comparison-truck', `${frame.truck}%`);
      stage.style.setProperty('--scan-exposure', String(frame.light));
      stage.toggleAttribute('data-comparison-ready', timeline.progress() >= .68);
    };
    stage.setAttribute('data-comparison-camera', '');
    timeline.fromTo(arrival, { opacity: .63 }, { opacity: 0, duration: .23 }, 0)
      .to(frame, { scale: 1, duration: .27 }, 0)
      .to(frame, { split: 0, duration: .45, ease: 'sine.inOut' }, .20)
      .to(frame, { light: .85, duration: .12 }, .20)
      .to(frame, { light: 0, duration: .11 }, .54)
      .to(frame, { scale: 1.035, truck: -1.4, duration: .22 }, .78)
      .eventCallback('onUpdate', renderFrame);

    const trigger = bindCamera(timeline, {
      trigger: section, start: 'top 93%', end: 'bottom 20%',
    }, 'desktop');
    settleCamera(trigger);
    renderFrame();
  }, section);

  return () => {
    context.revert();
    for (const property of ['--comparison-zoom', '--comparison-truck', '--scan-exposure']) {
      stage.style.removeProperty(property);
    }
    stage.removeAttribute('data-comparison-camera');
    stage.removeAttribute('data-comparison-ready');
    if (!stage.hasAttribute('data-comparison-manual')) renderComparisonSplit(stage, input, initialValue);
  };
}

function mountGallery(section: HTMLElement) {
  const rail = section.querySelector<HTMLOListElement>('.ce-collection-rail')!;
  const cards = Array.from(rail.children) as HTMLElement[];
  const closest = cards.findLastIndex(card => card.offsetLeft <= rail.scrollLeft + 2);
  const oldBox = section.getBoundingClientRect();
  const next = section.nextElementSibling;
  const before = next?.getBoundingClientRect().top;
  let active = -1;
  let trigger: ScrollTrigger;

  function report(index: number) {
    if (index === active) return;
    active = index;
    rail.dispatchEvent(new CustomEvent('collectionframe', { detail: index }));
  }

  const slot = 1 / cards.length;
  const rest = (index: number) => (index + .5) * slot;
  const restoreNext = (top: number | undefined) => {
    if (!next || top === undefined) return;
    const delta = next.getBoundingClientRect().top - top;
    if (Math.abs(delta) > 1) window.scrollBy({ top: delta, behavior: 'instant' });
  };

  rail.scrollTo({ left: 0, behavior: 'instant' });
  section.setAttribute('data-collection-camera', '');

  const context = gsap.context(() => {
    const timeline = createCameraTimeline();
    const clock = { progress: 0 };
    timeline.to(clock, { progress: 1, duration: 1, ease: 'none' }, 0)
      .fromTo(rail, { x: () => Math.min(42, rail.clientWidth * .032) }, {
        x: 0, duration: slot * .31, ease: 'sine.out',
      }, 0);

    cards.forEach((card, index) => {
      const shot = galleryShots[index];
      const photo = card.querySelector('img');
      const light = card.querySelector('.ce-collection-light');
      const copy = card.querySelector('figcaption');
      const begin = Math.max(0, (index - .32) * slot);
      const arrive = (index + .24) * slot;

      if (index + 1 < cards.length) {
        timeline.fromTo(rail, { x: () => -card.offsetLeft }, {
          x: () => -cards[index + 1].offsetLeft,
          duration: slot * .55, immediateRender: false,
        }, (index + .725) * slot);
      }

      timeline.fromTo(photo, { scale: 1.023, xPercent: 0, yPercent: 0, opacity: index ? .66 : 1 }, {
        scale: shot.scale, xPercent: shot.x, yPercent: shot.y, transformOrigin: shot.origin,
        opacity: 1, duration: slot * .69, immediateRender: false,
      }, begin)
        .set(light, { '--collection-light-point': shot.light }, 0)
        .fromTo(light, { opacity: 0 }, { opacity: shot.exposure, duration: slot * .24, immediateRender: false }, begin)
        .to(light, { opacity: 0, duration: slot * .43 }, arrive)
        .fromTo(copy, { opacity: index ? .65 : 1, y: index ? 7 : 0 }, {
          opacity: 1, y: 0, duration: slot * .31, immediateRender: false,
        }, arrive);
    });

    timeline.to(cards.at(-1)!.querySelector('img'), { opacity: .45, duration: .07 }, .93);
    timeline.eventCallback('onUpdate', () => {
      const index = Math.floor(clock.progress / slot + .05);
      report(Math.min(cards.length - 1, index));
    });
    trigger = bindCamera(timeline, { trigger: section, start: 'top top', end: 'bottom bottom', invalidateOnRefresh: true }, 'desktop');
  }, section);

  function seek(index: number) {
    const top = trigger.start + (trigger.end - trigger.start) * rest(index);
    window.scrollTo({ top, behavior: 'instant' });
  }

  function select(event: Event) {
    const index = (event as CustomEvent<number>).detail;
    if (!cards[index]) return;
    event.preventDefault();
    seek(index);
    if (active === index) rail.dispatchEvent(new CustomEvent('collectionframe', { detail: index }));
  }

  rail.addEventListener('collectionseek', select);
  ScrollTrigger.refresh();
  if (oldBox.bottom <= innerHeight && oldBox.top < 0) restoreNext(before);
  else if (closest > 0 && oldBox.top < innerHeight * .63 && oldBox.bottom > 0) seek(closest);
  settleCamera(trigger!);
  if (active === -1) report(0);

  return () => {
    const old = section.getBoundingClientRect();
    const nextTop = next?.getBoundingClientRect().top;
    const selected = Math.max(0, active);
    rail.removeEventListener('collectionseek', select);
    context.revert();
    section.removeAttribute('data-collection-camera');
    ScrollTrigger.refresh();
    if (old.bottom <= innerHeight && old.top < 0) restoreNext(nextTop);
    else if (old.top < 0) section.scrollIntoView({ behavior: 'instant' });
    rail.scrollTo({ left: cards[selected].offsetLeft, behavior: 'instant' });
  };
}

function mountWhenReady(section: HTMLElement, start: (section: HTMLElement) => () => void) {
  let active = true;
  let stop: (() => void) | undefined;
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    const images = Array.from(section.querySelectorAll('img'));
    for (const image of images) image.loading = 'eager';
    void Promise.allSettled(images.map(image => image.decode())).then(results => {
      if (active && results.every(result => result.status === 'fulfilled')) stop = start(section);
    });
  }, { rootMargin: '520px 0px' });
  observer.observe(section);
  return () => {
    active = false;
    observer.disconnect();
    stop?.();
  };
}

export function startEditorialCameras(root: HTMLElement) {
  const media = gsap.matchMedia();
  const comparison = root.querySelector<HTMLElement>('.ce-transformation')!;
  const gallery = root.querySelector<HTMLElement>('.ce-collection')!;
  media.add('(min-width: 1000px) and (min-height: 720px) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
    const stopComparison = mountWhenReady(comparison, mountComparison);
    const stopGallery = mountWhenReady(gallery, mountGallery);
    return () => {
      stopComparison();
      stopGallery();
    };
  }, root);
  return () => media.revert();
}
