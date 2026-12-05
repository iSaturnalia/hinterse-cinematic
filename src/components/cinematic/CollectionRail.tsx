'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

const railId = 'kollektion-fahrzeuge';
const numberLabel = (index: number) => String(index).padStart(2, '0');

export default function CollectionRail({ heading, children, count }: { heading: ReactNode; children: ReactNode; count: number }) {
  const railRef = useRef<HTMLOListElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const pendingIndex = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const rail = railRef.current;
    const controls = controlsRef.current;
    if (!rail || !controls) return;

    controls.hidden = false;
    const updateCameraIndex = (event: Event) => {
      const index = (event as CustomEvent<number>).detail;
      if (pendingIndex.current === index) pendingIndex.current = null;
      setActiveIndex(index);
    };
    const updateIndex = () => {
      if (rail.closest('[data-collection-camera]')) return;
      let closestIndex = 0;
      let closestDistance = Infinity;
      for (const [index, card] of Array.from(rail.children).entries()) {
        const distance = Math.abs((card as HTMLElement).offsetLeft - rail.scrollLeft);
        if (distance < closestDistance) {
          closestIndex = index;
          closestDistance = distance;
        }
      }

      if (closestDistance < 2 && closestIndex === pendingIndex.current) pendingIndex.current = null;
      setActiveIndex(closestIndex);
    };

    const clearPending = () => { pendingIndex.current = null; };
    const observer = new ResizeObserver(updateIndex);
    observer.observe(rail);
    rail.addEventListener('collectionframe', updateCameraIndex);
    rail.addEventListener('scroll', updateIndex, { passive: true });
    rail.addEventListener('scrollend', clearPending);
    rail.addEventListener('pointerdown', clearPending, { passive: true });
    rail.addEventListener('wheel', clearPending, { passive: true });

    return () => {
      observer.disconnect();
      rail.removeEventListener('collectionframe', updateCameraIndex);
      rail.removeEventListener('scroll', updateIndex);
      rail.removeEventListener('scrollend', clearPending);
      rail.removeEventListener('pointerdown', clearPending);
      rail.removeEventListener('wheel', clearPending);
    };
  }, []);

  function moveTo(index: number) {
    const rail = railRef.current;
    const next = Math.max(0, Math.min(count - 1, index));
    const card = rail?.children.item(next) as HTMLElement | null;
    if (!rail || !card) return;

    pendingIndex.current = next;
    if (!rail.dispatchEvent(new CustomEvent('collectionseek', { detail: next, cancelable: true }))) return;
    if (Math.abs(card.offsetLeft - rail.scrollLeft) < 2) {
      pendingIndex.current = null;
      return;
    }
    rail.scrollTo({ left: card.offsetLeft });
  }

  function step(direction: number) {
    moveTo((pendingIndex.current ?? activeIndex) + direction);
  }

  function handleKeys(event: KeyboardEvent<HTMLOListElement>) {
    if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return;

    switch (event.key) {
      case 'ArrowLeft': step(-1); break;
      case 'ArrowRight': step(1); break;
      case 'Home': moveTo(0); break;
      case 'End': moveTo(count - 1); break;
      default: return;
    }
    event.preventDefault();
  }

  return (
    <>
      <header className="ce-collection-heading">
        {heading}
        <div className="ce-collection-controls" ref={controlsRef} hidden>
          <div className="ce-collection-position">
            <p aria-hidden="true"><span>{numberLabel(activeIndex + 1)}</span> / {numberLabel(count)}</p>
            <span className="ce-visually-hidden" role="status">Fahrzeug {activeIndex + 1} von {count}</span>
            <progress aria-label="Position in der Kollektion" value={activeIndex + 1} max={count} />
          </div>
          <div className="ce-collection-arrows">
            <button type="button" aria-controls={railId} aria-label="Vorheriges Fahrzeug" aria-disabled={activeIndex === 0} onClick={() => step(-1)}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="m10 6-6 6 6 6M4 12h16" />
              </svg>
            </button>
            <button type="button" aria-controls={railId} aria-label="Nächstes Fahrzeug" aria-disabled={activeIndex === count - 1} onClick={() => step(1)}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="m14 6 6 6-6 6m6-6H4" />
              </svg>
            </button>
          </div>
        </div>
      </header>
      <div className="ce-collection-window">
        <ol className="ce-collection-rail" id={railId} aria-label="Fahrzeuge in der Kollektion" role="list" tabIndex={0} ref={railRef} onKeyDown={handleKeys}>
          {children}
        </ol>
      </div>
    </>
  );
}
