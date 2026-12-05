import { ActionLink } from '@/components/ui/Elements';
import ResponsivePhoto from '@/components/ui/ResponsivePhoto';
import VelocityMark from '@/components/ui/VelocityMark';

export default function Hero() {
  return (
    <section className="ce-hero" id="erwachen" aria-labelledby="hero-title">
      <div className="ce-hero-handoff">
        <div className="ce-hero-stage">
          <div className="ce-hero-art">
            <ResponsivePhoto id="hero/porsche-front" sizes="(max-width: 760px) 124vw, (max-width: 900px) and (orientation: portrait) 124vw, (min-width: 1840px) 1600px, 87vw" priority />
            <p className="ce-hero-fallback" role="status" hidden>Die Fahrzeugansicht ist gerade nicht verfügbar.</p>
            <div className="ce-hero-veil" aria-hidden="true" />
            <div className="ce-hero-light-mask" aria-hidden="true" />
            <VelocityMark className="ce-hero-mark" />
          </div>
          <div className="ce-hero-content hs-container">
            <div className="ce-hero-copy">
              <h1 id="hero-title">
                Jenseits<br />des<br />Originals<span>.</span>
              </h1>
              <p>Individuelle Fahrzeugveredelung.</p>
              <ActionLink href="#anatomie">Details entdecken</ActionLink>
            </div>
          </div>
          <div className="ce-hero-caption hs-container">
            <p>Porsche 911 GT3 RS</p>
            <a href="#anatomie" aria-label="Weiter zur Anatomie">
              <svg width="20" height="32" viewBox="0 0 20 32" fill="none" aria-hidden="true">
                <rect x="4.5" y=".5" width="11" height="20" rx="5.5" stroke="currentColor" />
                <path d="M10 5v4m-4 17 4 4 4-4" stroke="currentColor" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
