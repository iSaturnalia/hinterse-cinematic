'use client';

import { useEffect, useRef, type FormEvent, type PointerEvent, type ReactNode } from 'react';

import { renderComparisonSplit } from './comparison-state';

const dragThreshold = 6;

type Drag = { id: number; x: number; y: number; horizontal: boolean };

export default function ComparisonSlider({ original, hinterse }: { original: ReactNode; hinterse: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const drag = useRef<Drag | null>(null);

  useEffect(() => {
    if (slider.current) slider.current.disabled = false;
  }, []);

  function claimControl() {
    stage.current?.setAttribute('data-comparison-manual', '');
  }

  function updateSplit(input: HTMLInputElement, value = input.valueAsNumber) {
    claimControl();
    if (stage.current) renderComparisonSplit(stage.current, input, value);
  }

  function moveSplit(event: PointerEvent<HTMLDivElement>) {
    const input = slider.current;
    if (!input) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const relative = (event.clientX - bounds.left) / bounds.width;
    updateSplit(input, Math.round(Math.max(0, Math.min(1, relative)) * 100));
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || slider.current?.disabled) return;

    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, horizontal: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function trackDrag(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;

    if (!current.horizontal) {
      const horizontalDistance = Math.abs(event.clientX - current.x);
      const verticalDistance = Math.abs(event.clientY - current.y);
      if (event.pointerType === 'touch' && verticalDistance >= dragThreshold && verticalDistance > horizontalDistance) {
        drag.current = null;
        return;
      }
      if (horizontalDistance < dragThreshold) return;

      current.horizontal = true;
      slider.current?.focus({ preventScroll: true });
    }

    moveSplit(event);
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;

    if (current.horizontal || Math.abs(event.clientY - current.y) < dragThreshold) {
      slider.current?.focus({ preventScroll: true });
      moveSplit(event);
    }
    drag.current = null;
  }

  return (
    <figure className="ce-comparison">
      <figcaption className="ce-comparison-labels">
        <span>Original</span>
        <span>HINTERSE</span>
      </figcaption>
      <div
        className="ce-comparison-stage"
        ref={stage}
        onPointerDown={startDrag}
        onPointerMove={trackDrag}
        onPointerUp={endDrag}
        onLostPointerCapture={() => { drag.current = null; }}
      >
        <div className="ce-comparison-hinterse">{hinterse}</div>
        <div className="ce-comparison-original">{original}</div>
        <div className="ce-comparison-arrival" aria-hidden="true" />
        <div className="ce-comparison-scan" aria-hidden="true" />
        <input
          className="ce-comparison-range"
          ref={slider}
          type="range"
          min={0}
          max={100}
          defaultValue={50}
          aria-label="Original und HINTERSE vergleichen"
          aria-valuetext="50 Prozent Original, 50 Prozent HINTERSE"
          onFocus={claimControl}
          onInput={(event: FormEvent<HTMLInputElement>) => updateSplit(event.currentTarget)}
          disabled
        />
        <div className="ce-comparison-divider" aria-hidden="true">
          <span className="ce-comparison-grip">
            <svg width="26" height="20" viewBox="0 0 26 20" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="m9 6-4 4 4 4m8-8 4 4-4 4" />
            </svg>
          </span>
        </div>
      </div>
      <p className="ce-comparison-note">Zwei Konzeptaufnahmen im direkten Vergleich.</p>
    </figure>
  );
}
