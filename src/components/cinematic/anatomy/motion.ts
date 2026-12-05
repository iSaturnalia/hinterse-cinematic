import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { AnatomyShot } from './scenes';
import { bindCamera, createCameraTimeline, settleCamera } from '../camera-engine';
import { frameCenter, scrollFrames, wipeHalf } from '../scroll-frames';

function noteCurrent(nav: HTMLElement, id: string | undefined) {
  for (const link of nav.querySelectorAll('a')) {
    if (link.hash === `#${id}`) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

function mountStills(section: HTMLElement, shots: AnatomyShot[]) {
  const nav = section.querySelector<HTMLElement>('.an-stills .an-nav')!;
  const context = gsap.context(() => {
    for (const shot of shots.slice(1)) {
      const row = section.querySelector<HTMLElement>(`#${shot.id}`)!;
      const plane = row.querySelector('.an-still-plane');
      const camera = createCameraTimeline().fromTo(plane,
        { scale: 1.025, yPercent: 0 },
        { scale: shot.mobile.scale, yPercent: shot.mobile.y * .45 });
      bindCamera(camera, { trigger: row, start: 'top 94%', end: 'bottom 28%' }, 'touch');
      ScrollTrigger.create({
        trigger: row, start: 'top 55%', end: 'bottom 55%',
        onToggle: self => {
          if (self.isActive) noteCurrent(nav, shot.id);
          else nav.querySelector(`a[href="#${shot.id}"]`)?.removeAttribute('aria-current');
        },
      });
    }
  }, section);
  return () => { context.revert(); noteCurrent(nav, undefined); };
}

function prepareImages(layers: HTMLElement[], shots: AnatomyShot[], onReady: () => void) {
  const ready: boolean[] = [];
  let live = true;
  const images = layers.map((layer, index) => {
    const { image: photo } = shots[index];
    const image = new Image(photo.width, photo.height);
    const error = layer.querySelector<HTMLElement>('.an-image-error')!;
    error.hidden = true;
    image.alt = photo.alt;
    image.decoding = 'async';
    image.fetchPriority = index === 0 || location.hash === `#${shots[index].id}` ? 'high' : 'low';
    image.sizes = photo.sizes;
    image.srcset = photo.srcSet;
    image.src = photo.src;
    layer.querySelector('.an-image')!.append(image);

    function finish(failed: boolean) {
      if (!live) return;
      image.hidden = failed;
      error.hidden = !failed;
      ready[index] = true;
      onReady();
    }
    void image.decode().then(() => finish(false), () => finish(true));
    return image;
  });

  return {
    ready,
    clear() {
      live = false;
      images.forEach(image => image.remove());
    },
  };
}

function buildTimeline(layers: HTMLElement[], shots: AnatomyShot[]) {
  const timeline = createCameraTimeline();

  shots.forEach(({ camera }, index) => {
    const layer = layers[index];
    const cameraPlane = layer.querySelector('.an-camera');
    const light = layer.querySelector('.an-light');
    const start = index - (index > 0 ? wipeHalf : 0);
    const end = index + 1 + (index < shots.length - 1 ? wipeHalf : 0);
    const duration = end - start;

    if (camera.xUnit) {
      timeline.fromTo(layer, { '--an-truck': `${camera.x[0]}${camera.xUnit}` }, {
        '--an-truck': `${camera.x[1]}${camera.xUnit}`, duration,
      }, start);
    }

    timeline
      .fromTo(cameraPlane, { scale: camera.scale[0], x: camera.xUnit ? 0 : camera.x[0], y: camera.y[0], rotation: 0 }, {
        scale: camera.scale[1], x: camera.xUnit ? 0 : camera.x[1], y: camera.y[1], rotation: camera.rotation, duration,
      }, start)
      .fromTo(light, { opacity: camera.exposure }, { opacity: 0, duration }, start);
  });
  return timeline;
}

function sectionEndReached(box: DOMRect) {
  return box.top < 0 && box.bottom <= window.innerHeight;
}

function restoreNextPosition(next: Element | null, top: number | undefined) {
  if (!next || top === undefined) return;
  const difference = next.getBoundingClientRect().top - top;
  if (Math.abs(difference) > 1) window.scrollBy({top: difference, behavior: 'instant'});
}

function stillAtReadingPosition(stills: HTMLElement) {
  const readingLine = window.innerHeight * .28;
  return Array.from(stills.querySelectorAll<HTMLElement>('.an-still')).find(still => {
    const box = still.getBoundingClientRect();
    return box.top <= readingLine && box.bottom > readingLine;
  });
}

function mountCinema(section: HTMLElement, shots: AnatomyShot[], restoreInitialHash: boolean) {
  const screen = section.querySelector<HTMLElement>('.an-screen')!;
  const stills = section.querySelector<HTMLElement>('.an-stills')!;
  const nav = screen.querySelector<HTMLElement>('.an-nav')!;
  const meter = screen.querySelector<HTMLElement>('.an-progress')!;
  const counter = meter.querySelector<HTMLElement>('.an-count')!;
  const atmosphere = screen.querySelector<HTMLElement>('.an-atmosphere')!;
  const layers = Array.from(screen.querySelectorAll<HTMLElement>('.an-shot'));
  const copies = Array.from(screen.querySelectorAll<HTMLElement>('.an-copy'));
  const total = String(shots.length - 1).padStart(2, '0');
  let progress = 0;
  let visible: number[] = [];
  const images = prepareImages(layers, shots, () => render(progress));
  const oldBox = section.getBoundingClientRect();
  const nextSection = section.nextElementSibling;
  const oldNext = nextSection?.getBoundingClientRect().top;
  const atEnd = sectionEndReached(oldBox);
  const previousStill = oldBox.top < 0 && !atEnd ? stillAtReadingPosition(stills) : undefined;
  let current = -1;
  let trigger: ScrollTrigger;

  function render(value: number) {
    progress = value;
    meter.style.setProperty('--progress', String(progress));
    let { active: index, base, incoming, fraction } = scrollFrames(progress, shots.length);
    if (!images.ready[base] || incoming >= 0 && !images.ready[incoming]) {
      index = images.ready[index] ? index : current;
      base = index;
      incoming = -1;
    }

    const nextVisible = [base, incoming].filter(position => position >= 0);
    for (const position of visible) {
      if (!nextVisible.includes(position)) layers[position].style.removeProperty('visibility');
    }
    for (const position of nextVisible) {
      const layer = layers[position];
      layer.style.visibility = 'visible';
      layer.style.clipPath = position === incoming ? `inset(0 0 0 ${100 * (1 - fraction)}%)` : '';
    }
    visible = nextVisible;

    if (index < 0 || current === index) return;

    const previous = layers[current];
    if (previous?.contains(document.activeElement)) {
      const link = nav.querySelector<HTMLAnchorElement>(`a[href="#${shots[index].id}"]`) ?? nav.querySelector('a');
      link?.focus({ preventScroll: true });
    }
    if (previous) {
      previous.inert = true;
      const detail = previous.querySelector('details');
      detail?.removeAttribute('open');
      detail?.removeAttribute('data-preview-dismissed');
      copies[current].hidden = true;
    }
    layers[index].inert = false;
    copies[index].hidden = false;
    current = index;
    section.dataset.anatomyShot = shots[index].id;
    noteCurrent(nav, shots[index].detail ? shots[index].id : undefined);
    counter.textContent = `${shots[index].detail?.number ?? '00'} / ${total}`;
  }

  copies.forEach(copy => { copy.hidden = true; });
  stills.hidden = true;
  screen.hidden = false;
  section.dataset.anatomyMode = 'cinema';

  const context = gsap.context(() => {
    const timeline = buildTimeline(layers, shots);
    timeline.eventCallback('onUpdate', () => render(timeline.progress()));
    trigger = ScrollTrigger.create({
      animation: timeline,
      scrub: true,
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
    });
  }, section);

  function jump(id: string, smooth: boolean) {
    const index = shots.findIndex(frame => frame.id === id);
    if (index < 0 || !trigger) return;
    const progress = frameCenter(index, shots.length);
    window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * progress, behavior: smooth ? 'smooth' : 'instant' });
    if (!smooth) settleCamera(trigger);
  }

  function go(event: MouseEvent) {
    const link = (event.target as Element).closest('a');
    if (!link || !nav.contains(link) || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (window.location.hash !== link.hash) history.pushState(null, '', link.hash);
    jump(link.hash.slice(1), true);
  }

  const followHash = () => jump(window.location.hash.slice(1), false);
  const pointerLight = gsap.quickTo(atmosphere, 'x', { duration: .55, ease: 'power2.out' });
  const pointer = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') pointerLight((event.clientX / window.innerWidth - .5) * 16);
  };
  const resetPointer = () => pointerLight(0);
  const leaveDetail = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    const detail = layers[current]?.querySelector<HTMLDetailsElement>('details');
    const summary = detail?.querySelector('summary');
    if (!detail || !summary || !detail.open && !summary.matches(':hover, :focus-visible')) return;
    const wasOpen = detail.open;
    detail.open = false;
    detail.dataset.previewDismissed = '';
    if (wasOpen) summary.focus({ preventScroll: true });
  };
  const resetDetail = (event: FocusEvent | PointerEvent) => {
    const summary = (event.target as Element).closest('summary');
    if (summary && !summary.contains(event.relatedTarget as Node | null)) {
      summary.parentElement?.removeAttribute('data-preview-dismissed');
    }
  };

  screen.addEventListener('click', go);
  screen.addEventListener('pointermove', pointer, { passive: true });
  screen.addEventListener('pointerleave', resetPointer);
  screen.addEventListener('keydown', leaveDetail);
  screen.addEventListener('focusout', resetDetail);
  screen.addEventListener('pointerout', resetDetail);
  window.addEventListener('hashchange', followHash);
  ScrollTrigger.refresh();
  const directShot = restoreInitialHash && shots.some(shot => `#${shot.id}` === window.location.hash);
  if (directShot) followHash();
  else if (atEnd) restoreNextPosition(nextSection, oldNext);
  else if (previousStill) jump(previousStill.id, false);
  settleCamera(trigger!);
  render(trigger!.progress);

  return () => {
    const old = section.getBoundingClientRect();
    const nextTop = nextSection?.getBoundingClientRect().top;
    const selected = shots[current];
    const hadFocus = screen.contains(document.activeElement);
    screen.removeEventListener('click', go);
    screen.removeEventListener('pointermove', pointer);
    screen.removeEventListener('pointerleave', resetPointer);
    screen.removeEventListener('keydown', leaveDetail);
    screen.removeEventListener('focusout', resetDetail);
    screen.removeEventListener('pointerout', resetDetail);
    window.removeEventListener('hashchange', followHash);
    pointerLight.tween.kill();
    atmosphere.style.removeProperty('transform');
    context.revert();
    images.clear();
    for (const layer of layers) {
      layer.style.removeProperty('visibility');
      layer.style.removeProperty('clip-path');
      layer.querySelector('details')?.removeAttribute('open');
      layer.inert = true;
    }
    noteCurrent(nav, undefined);
    delete section.dataset.anatomyMode;
    delete section.dataset.anatomyShot;
    screen.hidden = true;
    stills.hidden = false;

    if (sectionEndReached(old)) {
      restoreNextPosition(nextSection, nextTop);
      if (hadFocus && old.bottom > 0) section.focus({ preventScroll: true });
    } else if (old.top <= 0) {
      const staticShot = selected && section.querySelector(`#${selected.id}`);
      if (hadFocus) (staticShot?.querySelector('summary') ?? section).focus({ preventScroll: true });
      (staticShot || section).scrollIntoView();
    }
    ScrollTrigger.refresh();
  };
}

export function mountAnatomy(section: HTMLElement, shots: AnatomyShot[], desktop: boolean, restoreInitialHash: boolean) {
  return desktop ? mountCinema(section, shots, restoreInitialHash) : mountStills(section, shots);
}
