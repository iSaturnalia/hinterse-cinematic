'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ActionButton } from '@/components/ui/Elements';
import { useProjectConfiguration } from './ProjectConfiguration';

type PaintVariant = {
  id: string;
  label: string;
  perspective: 'side' | 'front';
  image: { alt: string; src: string; srcSet: string; sizes: string; width: number; height: number };
};

type Frame = { index: number; token: number };
type IncomingFrame = Frame & { ready: boolean };
type Preview = {
  current: Frame;
  reveal: Frame | null;
  pending: IncomingFrame | null;
  failed: number | null;
  currentUnavailable: boolean;
};

function startReadyReveal(state: Preview): Preview {
  if (state.reveal || !state.pending?.ready) return state;
  const { index, token } = state.pending;
  return { ...state, reveal: { index, token }, pending: null };
}

function finishReveal(state: Preview, token: number): Preview {
  if (state.reveal?.token !== token) return state;
  return startReadyReveal({ ...state, current: state.reveal, reveal: null, currentUnavailable: false });
}

export default function PhotoCustomizer({ variants, heading }: { variants: PaintVariant[]; heading: ReactNode }) {
  const figure = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const revealMotion = useRef<ReturnType<typeof import('./configurator-camera').startPaintReveal> | null>(null);
  const expedite = useRef(false);
  const primaryImage = useRef<HTMLImageElement>(null);
  const controls = useRef<HTMLFieldSetElement>(null);
  const sequence = useRef(0);
  const { paint, setPaint } = useProjectConfiguration();
  const [preview, setPreview] = useState<Preview>({
    current: { index: 0, token: 0 }, reveal: null, pending: null, failed: null, currentUnavailable: false,
  });
  const { current, reveal, pending, failed, currentUnavailable } = preview;
  const displayed = variants[current.index];
  const alternateAngle = displayed.perspective === 'front';
  const selectedIndex = pending?.index ?? reveal?.index ?? current.index;
  const busy = Boolean(reveal || pending);
  const changesPerspective = reveal && variants[reveal.index].perspective !== displayed.perspective;

  useEffect(() => {
    if (controls.current) controls.current.disabled = false;
    const image = primaryImage.current;
    if (image?.complete && !image.naturalWidth) {
      setPreview(state => state.current.token === 0 ? { ...state, currentUnavailable: true, failed: 0 } : state);
    }

    const photoFigure = figure.current;
    if (!photoFigure || !stage.current) return;
    let active = true;
    let stopCamera: (() => void) | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void import('./configurator-camera').then(({ startConfiguratorCamera }) => {
        if (active && stage.current) stopCamera = startConfiguratorCamera(stage.current);
      }).catch(() => {
        // The configuration remains available without camera motion.
      });
      for (const { image } of variants.slice(1, 3)) {
        const preload = new Image();
        preload.fetchPriority = 'low';
        preload.sizes = image.sizes;
        preload.srcset = image.srcSet;
        preload.src = image.src;
      }
    }, { rootMargin: '360px 0px' });
    observer.observe(photoFigure);
    return () => {
      active = false;
      observer.disconnect();
      stopCamera?.();
    };
  }, [variants]);

  useEffect(() => {
    expedite.current = Boolean(reveal && pending);
    if (expedite.current) revealMotion.current?.accelerate();
  }, [reveal, pending]);

  useEffect(() => {
    const element = stage.current;
    if (!reveal || !element) return;
    const outgoing = element.querySelector<HTMLElement>('.ce-config-frame--current');
    const incoming = element.querySelector<HTMLElement>('.ce-config-frame--incoming');
    const finish = () => setPreview(state => finishReveal(state, reveal.token));
    if (!outgoing || !incoming || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish();
      return;
    }

    let active = true;
    void import('./configurator-camera').then(({ startPaintReveal }) => {
      if (!active) return;
      revealMotion.current = startPaintReveal(element, outgoing, incoming, Boolean(changesPerspective), finish);
      if (expedite.current) revealMotion.current.accelerate();
    }).catch(() => { if (active) finish(); });
    return () => {
      active = false;
      revealMotion.current?.stop();
      revealMotion.current = null;
    };
  }, [changesPerspective, reveal]);

  useEffect(() => {
    if (busy || !paint || currentUnavailable || paint === displayed.label) return;
    setPaint(displayed.label);
  }, [busy, currentUnavailable, displayed.label, paint, setPaint]);

  function requestProject() {
    setPaint(displayed.label);
    window.location.hash = 'kontakt';
    const contact = document.getElementById('kontakt');
    contact?.focus({ preventScroll: true });
    contact?.scrollIntoView();
  }

  function request(index: number) {
    stage.current?.setAttribute('data-config-operated', '');
    const token = ++sequence.current;
    setPreview(state => {
      if (state.pending?.index === index) return state;
      if (state.reveal?.index === index || (!state.reveal && state.current.index === index && !state.currentUnavailable)) {
        return { ...state, pending: null, failed: null };
      }
      return { ...state, pending: { index, token, ready: false }, failed: null };
    });
  }

  function fail(frame: Frame) {
    setPreview(state => {
      if (state.pending?.token === frame.token) {
        return { ...state, pending: null, failed: frame.index };
      }
      if (state.reveal?.token === frame.token) {
        return startReadyReveal({ ...state, reveal: null, failed: frame.index });
      }
      if (state.current.token === frame.token) {
        return { ...state, currentUnavailable: true, failed: frame.index };
      }
      return state;
    });
  }

  async function decode(frame: Frame, image: HTMLImageElement) {
    try {
      await image.decode();
      setPreview(state => state.pending?.token === frame.token
        ? startReadyReveal({ ...state, pending: { ...state.pending, ready: true } })
        : state);
    } catch {
      fail(frame);
    }
  }

  const frames = [current, reveal, pending].filter((frame): frame is Frame => frame !== null);
  const unavailable = failed !== null ? variants[failed] : null;

  return (
    <div className="ce-config-grid">
      {heading}
      <figure className="ce-config-figure" ref={figure} aria-busy={busy}>
        <div className="ce-config-stage" ref={stage} data-fade={reveal ? (changesPerspective ? 'through-black' : 'paint-mask') : undefined}>
          <div className="ce-config-camera">
            {currentUnavailable && <p className="ce-config-fallback">Die Fahrzeugansicht ist gerade nicht verfügbar.</p>}
            {frames.map(frame => {
              const isCurrent = frame.token === current.token;
              const isPending = frame.token === pending?.token;
              const role = isCurrent ? 'current' : isPending ? 'pending' : 'incoming';
              const photo = variants[frame.index].image;
              return (
                <div
                  className={`ce-config-frame ce-config-frame--${role}`}
                  data-variant={variants[frame.index].id}
                  data-perspective={variants[frame.index].perspective}
                  data-unavailable={isCurrent && currentUnavailable || undefined}
                  key={frame.token}
                >
                  <img
                    {...photo}
                    alt={isCurrent ? photo.alt : ''}
                    ref={isCurrent ? primaryImage : undefined}
                    fetchPriority={isPending ? 'high' : undefined}
                    loading={frame.token === 0 ? 'lazy' : 'eager'}
                    decoding="async"
                    onLoad={isPending ? event => { void decode(frame, event.currentTarget); } : undefined}
                    onError={() => fail(frame)}
                  />
                </div>
              );
            })}
            <div className="ce-config-paint-light" aria-hidden="true" />
          </div>
          <div className="ce-config-arrival" aria-hidden="true" />
          <div className="ce-config-exit-shade" aria-hidden="true" />
        </div>
        <figcaption className="ce-config-caption">
          <span>Porsche 911 GT3 RS</span>
          <span className={alternateAngle ? 'ce-config-angle' : undefined} aria-live="polite">
            {alternateAngle ? 'Andere Perspektive' : 'Lackstudie'}
          </span>
        </figcaption>
      </figure>

      <div className="ce-config-controls">
        <fieldset className="ce-config-paints" ref={controls} disabled>
          <legend>Lackierung</legend>
          <div className="ce-config-swatches">
            {variants.map(({ id, label }, index) => (
              <label key={id} title={label}>
                <input
                  type="radio"
                  name="lackierung"
                  value={id}
                  checked={selectedIndex === index}
                  onChange={() => request(index)}
                />
                <span className="ce-config-swatch" data-paint={id} aria-hidden="true" />
                <span className="ce-visually-hidden">{label}</span>
              </label>
            ))}
          </div>
          <p className="ce-config-paint-name" aria-live="polite">{displayed.label}</p>
          <div className="ce-config-feedback">
            <p role="status">{pending && !pending.ready
              ? `${variants[pending.index].label}: Vorschau wird geladen.`
              : unavailable
                ? `${unavailable.label}: Vorschau konnte nicht geladen werden.`
                : ''}</p>
            {failed !== null && <button className="ce-config-retry" type="button" onClick={() => request(failed)}>Erneut laden</button>}
          </div>
          <ActionButton
            variant="outline"
            disabled={busy || currentUnavailable}
            onClick={requestProject}
          >
            Konfiguration anfragen
          </ActionButton>
        </fieldset>
        <noscript><p className="ce-config-noscript">Die Lackauswahl benötigt JavaScript.</p></noscript>
      </div>
    </div>
  );
}
