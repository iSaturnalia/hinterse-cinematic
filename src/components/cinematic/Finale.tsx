import { ActionLink } from '@/components/ui/Elements';
import ResponsivePhoto from '@/components/ui/ResponsivePhoto';

export default function Finale() {
  return (
    <section className="ce-finale" id="finale" aria-labelledby="finale-title">
      <div className="ce-finale-art">
        <div className="ce-finale-camera">
          <ResponsivePhoto id="finale/porsche-rear" sizes="(max-width: 700px) 142vw, (min-width: 1740px) 1696px, 100vw" />
          <div className="ce-finale-exposure" aria-hidden="true" />
        </div>
      </div>
      <div className="ce-finale-copy hs-container">
        <h2 className="ce-editorial-title" id="finale-title">
          Dein Fahrzeug<span>.</span><br />Deine Vision<span>.</span>
          <small className="ce-finale-signature">HINTERSE.</small>
        </h2>
        <ActionLink href="#kontakt">Projekt anfragen</ActionLink>
      </div>
    </section>
  );
}
