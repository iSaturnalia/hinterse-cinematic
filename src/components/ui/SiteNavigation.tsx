'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { useChapterPosition } from './useChapterPosition';
import Brand from './Brand';
import { ActionLink, Icon } from './Elements';

type NavItem = { label: string; href: string };

function showSection(href: string) {
  const target = document.getElementById(href.slice(1));
  if (!target) return;
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ behavior: 'instant' });
  window.dispatchEvent(new Event('hintersechapter'));
}

function visitChapter(href: string) {
  const state = { ...window.history.state, hinterseChapter: href };
  if (window.location.hash === href) window.history.replaceState(state, '', href);
  else window.history.pushState(state, '', href);
  showSection(href);
}

export default function SiteNavigation({ items, action, brandHref = '/', className = '', chapterNavigation = false }: { items: NavItem[]; action: NavItem; brandHref?: string; className?: string; chapterNavigation?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const header = useRef<HTMLElement>(null);
  const { active, pastHeader, progress } = useChapterPosition(chapterNavigation, header, items, action);
  const current = items[active];
  const chapterNumber = String(active + 1).padStart(2, '0');
  const ariaCurrent = (item: NavItem) => chapterNavigation && items.indexOf(item) === active ? 'location' : undefined;
  const destination = useRef<string | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const desktop = matchMedia('(min-width: 901px)');
    const closeOnDesktop = () => { if (desktop.matches && !chapterNavigation) dialog.current?.close(); };
    desktop.addEventListener('change', closeOnDesktop);
    return () => { document.body.style.overflow = previous; desktop.removeEventListener('change', closeOnDesktop); };
  }, [chapterNavigation, open]);
  useEffect(() => {
    if (!chapterNavigation) return;
    let frame = 0;
    const valid = new Set([...items, action].map(item => item.href));
    const hash = window.location.hash;
    if (valid.has(hash) && window.history.state?.hinterseChapter !== hash) {
      window.history.replaceState({ ...window.history.state, hinterseChapter: hash }, '', hash);
    }
    const restore = (event: PopStateEvent) => {
      const href = window.location.hash;
      if (!valid.has(href) || event.state?.hinterseChapter !== href) return;
      cancelAnimationFrame(frame);
      // Restore named chapters after the browser has applied its saved scroll offset.
      frame = requestAnimationFrame(() => { if (window.location.hash === href) showSection(href); });
    };
    window.addEventListener('popstate', restore);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('popstate', restore);
    };
  }, [action, chapterNavigation, items]);
  const close = () => dialog.current?.close();
  const openMenu = (event: MouseEvent<HTMLButtonElement>) => {
    destination.current = null;
    opener.current = event.currentTarget;
    dialog.current?.showModal();
    setOpen(true);
  };
  const follow = (event: MouseEvent<HTMLAnchorElement>, item: NavItem, fromDialog = false) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    if (chapterNavigation) event.preventDefault();
    if (fromDialog) {
      destination.current = item.href;
      close();
    } else if (chapterNavigation) visitChapter(item.href);
  };
  return <>
    <header ref={header} className={`hs-header hs-container ${className}`}>
      <Brand href={brandHref} />
      <nav className="hs-desktop-nav" aria-label={chapterNavigation ? 'Filmkapitel' : 'Hauptnavigation'}>{items.map(item => <a key={item.href} href={item.href} aria-current={ariaCurrent(item)} onClick={event => follow(event, item)}>{item.label}</a>)}</nav>
      <ActionLink className="hs-header-action" href={action.href} onClick={event => follow(event, action)}>{action.label}</ActionLink>
      <button className="hs-menu-trigger hs-icon-button" aria-label="Menü öffnen" aria-expanded={open} aria-controls="hs-mobile-menu" onClick={openMenu}><Icon name="menu" /></button>
    </header>
    {chapterNavigation && <>
      <div className="ce-film-progress" ref={progress} role="progressbar" aria-label="Filmfortschritt" aria-valuenow={0} hidden><i /></div>
      <button className="ce-chapter-trigger" hidden={!pastHeader} title="Filmkapitel öffnen" aria-haspopup="dialog"
        aria-expanded={open} aria-controls="hs-mobile-menu" onClick={openMenu}>
        {current && <span className="ce-chapter-number">{chapterNumber}{' '}</span>}
        <span>{current?.label ?? 'Kontakt'}</span><Icon name="menu" />
      </button>
    </>}
    <dialog ref={dialog} id="hs-mobile-menu" className={chapterNavigation ? "hs-menu-dialog ce-chapter-menu" : "hs-menu-dialog"} aria-labelledby="hs-menu-title" onKeyDown={event => {
      if (event.key !== 'Tab') return;
      const targets = event.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
      const first = targets[0], last = targets[targets.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }} onClose={() => {
      setOpen(false);
      if (destination.current?.startsWith('#')) {
        if (chapterNavigation) visitChapter(destination.current);
        else showSection(destination.current);
      } else if (!destination.current) opener.current?.focus();
    }}>
      <div className="hs-menu-top"><Brand href={brandHref} /><button className="hs-icon-button" aria-label="Menü schließen" onClick={close} autoFocus><Icon name="close" /></button></div>
      <p id="hs-menu-title" className="hs-index">{chapterNavigation ? 'Filmkapitel' : 'Navigation'}</p>
      <nav aria-label={chapterNavigation ? 'Kapitelauswahl' : 'Mobile Navigation'}>{items.map((item, index) => <a key={item.href} href={item.href} aria-current={ariaCurrent(item)} onClick={event => follow(event, item, true)}><span>{String(index + 1).padStart(2, '0')}</span>{item.label}<Icon name="arrow" /></a>)}</nav>
      <ActionLink variant="outline" href={action.href} onClick={event => follow(event, action, true)}>{action.label}</ActionLink>
      <p className="hs-menu-signature">RAW PERFORMANCE.<br />MECHANICAL ART.</p>
    </dialog>
  </>;
}
