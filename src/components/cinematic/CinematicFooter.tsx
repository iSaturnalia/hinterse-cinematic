import Brand from '@/components/ui/Brand';

export default function CinematicFooter() {
  return (
    <footer className="ce-footer ce-footer--cinematic hs-container">
      <div className="ce-footer-brand">
        <Brand />
        <p>UNTITLED LAB</p>
        <p>Designkonzept · KI-generierte Visualisierungen</p>
      </div>
      <div className="ce-footer-disclosures">
        <details>
          <summary>Impressum</summary>
          <p>HINTERSE ist ein fiktives Atelier in einem Designkonzept von UNTITLED LAB.</p>
        </details>
        <details>
          <summary>Datenschutz</summary>
          <p>Die Demoprüfung läuft in Deinem Browser. Formulardaten werden weder übertragen noch gespeichert.</p>
        </details>
      </div>
    </footer>
  );
}
