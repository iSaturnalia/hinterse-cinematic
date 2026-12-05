import type { Metadata } from 'next';
import SiteNavigation from '@/components/ui/SiteNavigation';
import Brand from '@/components/ui/Brand';
import { ActionLink, Icon, SectionIndex } from '@/components/ui/Elements';
import ControlExamples from '@/components/ui/ControlExamples';
import FormExample from '@/components/ui/FormExample';
import ResponsivePhoto from '@/components/ui/ResponsivePhoto';

export const metadata: Metadata = { title: 'HINTERSE — Gestaltungssystem', robots: { index: false, follow: false } };
const colors = [
  ['Obsidian Black', '#090909', 'obsidian'], ['Carbon', '#1E2022', 'carbon'], ['Titanium', '#73777A', 'titanium'],
  ['Porcelain', '#F1F1F1', 'porcelain'], ['Racing Red', '#C32630', 'racing-red'], ['Graphite Metallic', '#43464A', 'graphite'],
];

export default function DesignSystemPage() {
  return <div className="hs-system">
    <a className="skip-link" href="#system-content">Zum Inhalt</a>
    <SiteNavigation brandHref="/design-system" items={[{ label: 'Grundlagen', href: '#grundlagen' }, { label: 'Elemente', href: '#elemente' }, { label: 'Formular', href: '#formular' }]} action={{ label: 'Bildbeispiel', href: '#bild' }} />
    <main id="system-content" className="hs-container">
      <section className="hs-system-intro" id="grundlagen" aria-labelledby="system-title">
        <div><SectionIndex index="03">Gestaltungssystem</SectionIndex><h1 className="hs-display" id="system-title">Jenseits<br />des<br /><span className="hs-word">Originals<span className="hs-period">.</span></span></h1></div>
        <div className="hs-intro-aside"><span className="hs-index">HINTERSE / UNTITLED LAB</span><p className="hs-intro-statement">Raw Performance.<br />Mechanical Art.</p><p>Die gemeinsame Formensprache für eine digitale Fahrzeugstudie. Reduziert auf Material, Bewegung und Charakter.</p><ActionLink href="#bild">Bildbeispiel ansehen</ActionLink><span className="hs-local-label">CINEMATIC EDITION</span></div>
      </section>

      <section className="hs-system-section" aria-labelledby="palette-title">
        <div className="hs-section-intro"><SectionIndex index="01">Farbe & Material</SectionIndex><h2 id="palette-title" className="hs-heading">Schwarz trägt.<br />Rot führt<span className="hs-period">.</span></h2><p>Sechs feste Farben. Rot markiert die Handlung; helle Typografie trägt die Information.</p></div>
        <div className="hs-palette">{colors.map(([label, hex, token]) => <div className="hs-palette-item" key={token}><div className="hs-color-chip" style={{ background: `var(--color-${token})` }} /><div><span>{label}</span><span>{hex}</span></div></div>)}</div>
      </section>

      <section className="hs-system-section hs-type-section" aria-labelledby="type-title">
        <div className="hs-section-intro"><SectionIndex index="02">Typografie</SectionIndex><h2 id="type-title" className="hs-heading">Klar im<br />Ausdruck<span className="hs-period">.</span></h2></div>
        <div className="hs-type-specimens">
          <div><span className="hs-sample-label">SPACE GROTESK / TITEL</span><p className="hs-type-display">Form. Funktion.<br />Performance<span className="hs-period">.</span></p></div>
          <div><span className="hs-sample-label">SOURCE SANS 3 / NAVIGATION & DETAILS</span><p className="hs-type-technical">Deine Konfiguration. Deine Perspektive.</p><p className="hs-type-numbers">01 / 02 / 03 — 0123456789</p></div>
          <div><span className="hs-sample-label">MONTSERRAT / FLIESSTEXT</span><p className="hs-body-specimen">Jedes Detail verändert den Ausdruck. Entdecke Farben und Oberflächen in einer fotografischen Fahrzeugstudie.</p><p className="hs-glyphs">Ä Ö Ü ä ö ü ß · Präzision · Oberfläche</p></div>
        </div>
      </section>

      <section className="hs-system-section" id="elemente" aria-labelledby="elements-title">
        <div className="hs-section-intro"><SectionIndex index="03">Interaktion</SectionIndex><h2 id="elements-title" className="hs-heading">Weniger Geste.<br />Mehr Richtung<span className="hs-period">.</span></h2><p>Klare Ziele, sichtbare Auswahl und Bedienung mit Maus, Touch oder Tastatur.</p></div>
        <div className="hs-component-columns"><div className="hs-action-examples"><span className="hs-sample-label">TEXT / LINIE / PFEIL</span><ActionLink href="#bild">Bildbeispiel ansehen</ActionLink><ActionLink variant="outline" href="#formular">Formular ausprobieren</ActionLink><div className="hs-icon-sheet">{(['arrow', 'menu', 'close', 'plus', 'minus', 'check', 'chevron'] as const).map(name => <span key={name} title={name}><Icon name={name} /></span>)}</div><p className="hs-component-note">Lineare Zeichen. Keine dekorativen Effekte. Der Fokus bleibt sichtbar.</p></div><ControlExamples /></div>
      </section>

      <section className="hs-system-section" id="bild" aria-labelledby="bild-title">
        <h2 className="hs-heading" id="bild-title">Bildbeispiel</h2>
        <figure className="hs-photo-specimen">
          <ResponsivePhoto id="anatomy/03-carbon-wing" sizes="(max-width: 1040px) 92vw, 960px" />
          <figcaption>Carbon-Heckflügel</figcaption>
        </figure>
      </section>

      <section className="hs-system-section hs-form-section" id="formular" aria-labelledby="form-title">
        <div className="hs-section-intro"><SectionIndex index="04">Formular & Feedback</SectionIndex><h2 id="form-title" className="hs-heading">Dein Fahrzeug.<br />Deine Regeln<span className="hs-period">.</span></h2><p>Eine lokale Vorschau der Eingabefelder und Rückmeldungen. Hier entsteht noch keine Projektanfrage.</p></div><FormExample />
      </section>

      <section className="hs-system-section hs-principles" aria-labelledby="principles-title"><SectionIndex index="05">Gestaltungsprinzipien</SectionIndex><h2 id="principles-title" className="hs-heading">Präzision<br />in jedem Detail<span className="hs-period">.</span></h2><div><article><span>01</span><h3>Raum</h3><p>Offene Flächen, präzise Kanten, dünne Linien. Das Fahrzeug bekommt den größten Raum.</p></article><article><span>02</span><h3>Bewegung</h3><p>Bewegung erklärt den Perspektivwechsel. Mit reduzierter Bewegung reagiert die Ansicht direkt.</p></article><article><span>03</span><h3>Ehrlichkeit</h3><p>Ein Konzept von UNTITLED LAB. Keine erfundenen Leistungswerte, keine behaupteten Umbaupakete.</p></article></div></section>
    </main>
    <footer className="hs-system-footer hs-container"><Brand href="/design-system" /><p>KONZEPT VON UNTITLED LAB</p><ActionLink href="#grundlagen">Nach oben</ActionLink></footer>
  </div>;
}
