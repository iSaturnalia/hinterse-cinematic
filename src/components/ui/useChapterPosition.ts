'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';

type Destination = { href: string };

export function useChapterPosition(
  enabled: boolean,
  header: RefObject<HTMLElement | null>,
  chapters: Destination[],
  action: Destination,
) {
  const progress = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [pastHeader, setPastHeader] = useState(false);

  useEffect(() => {
    const bar = progress.current;
    const topBar = header.current;
    if (!enabled || !bar || !topBar) return;
    const fill = bar.querySelector<HTMLElement>('i')!;
    const sections = [...chapters, action].map(({ href }) => document.getElementById(href.slice(1)));
    let offsets: number[] = [];
    let headerBottom = 0;
    let readingLine = 0;
    let maxScroll = 0;
    let previousChapter = -1;
    let previousProgress = -1;
    let detachedHeader = false;
    let frame = 0;
    let needsLayout = true;
    let lastY = window.scrollY;

    function update() {
      frame = 0;
      const y = window.scrollY;
      if (needsLayout || Math.abs(y - lastY) > readingLine) {
        offsets = sections.map(section => section ? section.getBoundingClientRect().top + y : Infinity);
        headerBottom = topBar!.getBoundingClientRect().bottom + y;
        readingLine = Math.min(innerHeight * .26, 220);
        maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
        needsLayout = false;
      }
      lastY = y;
      const chapter = Math.max(0, offsets.findLastIndex(offset => offset <= y + readingLine));
      if (chapter !== previousChapter) {
        previousChapter = chapter;
        setActive(chapter);
      }
      if ((y > headerBottom) !== detachedHeader) {
        detachedHeader = y > headerBottom;
        setPastHeader(detachedHeader);
      }
      // Chapter boundaries stay meaningful when a desktop scene adds its scroll runway.
      const segment = Math.max(0, offsets.findLastIndex(offset => offset <= y + 1));
      const start = segment === 0 ? 0 : Math.min(maxScroll, offsets[segment]);
      const end = Math.min(maxScroll, offsets[segment + 1] ?? maxScroll);
      const local = Math.min(1, Math.max(0, (y - start) / Math.max(1, end - start)));
      const ratio = y >= maxScroll - 1 ? 1 : (segment + local) / offsets.length;
      fill.style.transform = `scaleX(${ratio})`;
      const percent = Math.floor(ratio * 100);
      if (percent !== previousProgress) {
        previousProgress = percent;
        bar!.setAttribute('aria-valuenow', String(percent));
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    function measure() {
      needsLayout = true;
      schedule();
    }

    const layout = new ResizeObserver(measure);
    for (const element of [document.body, topBar, ...sections]) if (element) layout.observe(element);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', measure, { passive: true });
    window.addEventListener('hashchange', measure);
    window.addEventListener('hintersechapter', measure);
    window.addEventListener('pageshow', measure);
    bar.hidden = false;
    update();

    return () => {
      if (frame) cancelAnimationFrame(frame);
      layout.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', measure);
      window.removeEventListener('hashchange', measure);
      window.removeEventListener('hintersechapter', measure);
      window.removeEventListener('pageshow', measure);
      bar.hidden = true;
    };
  }, [enabled, header, chapters, action]);

  return { active, pastHeader, progress };
}
