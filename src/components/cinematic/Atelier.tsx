import type { ComponentProps } from 'react';
import ResponsivePhoto from '@/components/ui/ResponsivePhoto';

type PhotoProps = ComponentProps<typeof ResponsivePhoto>;

function AtelierPhoto({ frame, ...photo }: PhotoProps & { frame: string }) {
  return (
    <figure className={`ce-atelier-photo ce-atelier-photo--${frame}`} data-atelier-photo>
      <div className="ce-atelier-mask" data-atelier-mask>
        <ResponsivePhoto {...photo} />
      </div>
    </figure>
  );
}

function EditorialRule() {
  return <div className="ce-atelier-rule" data-atelier-rule aria-hidden="true" />;
}

export default function Atelier() {
  return (
    <section className="ce-atelier" id="atelier" aria-labelledby="atelier-title">
      <header className="ce-atelier-opening hs-container ce-atelier-grid">
        <EditorialRule />
        <div className="ce-atelier-index ce-atelier-index--chapter" aria-hidden="true">06</div>
        <h2 className="ce-atelier-title" id="atelier-title">Unser Atelier<span>.</span></h2>
        <p className="ce-atelier-note">HINTERSE Designkonzept mit KI-generierten Visualisierungen.</p>
        <AtelierPhoto frame="panorama" id="atelier/01-interior" sizes="(min-width: 1750px) 1600px, 92vw" />
      </header>

      <section className="ce-atelier-spread ce-atelier-craft" aria-labelledby="atelier-craft-title">
        <div className="hs-container ce-atelier-grid">
          <EditorialRule />
          <div className="ce-atelier-index" data-atelier-reveal><span aria-hidden="true">01</span> Handwerk</div>
          <h3 className="ce-atelier-headline" id="atelier-craft-title">
            <span data-atelier-reveal>Präzision</span>{' '}
            <span data-atelier-reveal>bis ins Detail<b>.</b></span>
          </h3>
          <AtelierPhoto frame="craft" id="atelier/02-carbon-craft" sizes="(max-width: 760px) 92vw, (min-width: 1750px) 930px, 57vw" />
          <AtelierPhoto frame="installation" id="atelier/03-aero-installation" sizes="(max-width: 760px) 85vw, (min-width: 1750px) 540px, 35vw" />
        </div>
      </section>

      <section className="ce-atelier-spread ce-atelier-materials" aria-labelledby="atelier-materials-title">
        <div className="hs-container ce-atelier-grid">
          <EditorialRule />
          <div className="ce-atelier-index" data-atelier-reveal><span aria-hidden="true">02</span> Materialien</div>
          <h3 className="ce-atelier-headline" id="atelier-materials-title">
            <span data-atelier-reveal>Keine</span>{' '}
            <span data-atelier-reveal>Kompromisse<b>.</b></span>
          </h3>
          <AtelierPhoto frame="carbon" id="atelier/04-carbon-detail" sizes="(max-width: 760px) 92vw, (min-width: 1750px) 1060px, 62vw" />
          <AtelierPhoto frame="samples" id="atelier/06-engineering-materials" sizes="(max-width: 760px) 78vw, (min-width: 1750px) 520px, 32vw" />
          <AtelierPhoto frame="stitch" id="atelier/05-alcantara-stitch" sizes="(max-width: 760px) 84vw, (min-width: 1750px) 790px, 48vw" />
        </div>
      </section>

      <div className="ce-atelier-closing">
        <div className="hs-container ce-atelier-grid">
          <EditorialRule />
          <p className="ce-atelier-statement">
            <span data-atelier-reveal>Technik<b>.</b></span>{' '}
            <span data-atelier-reveal>Handwerk<b>.</b></span>{' '}
            <span data-atelier-reveal>Leidenschaft<b>.</b></span>
          </p>
        </div>
      </div>
    </section>
  );
}
