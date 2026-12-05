import { SectionIndex } from '@/components/ui/Elements';
import { responsivePhotoData } from '@/components/ui/ResponsivePhoto';
import PhotoCustomizer from './PhotoCustomizer';

const colors = [
  { id: 'graphit', label: 'Graphit Metallic', photo: 'configurator/graphite-metallic', perspective: 'side' },
  { id: 'racing-red', label: 'Racing Red', photo: 'configurator/racing-red', perspective: 'front' },
  { id: 'silber', label: 'Silber Metallic', photo: 'configurator/silver-metallic', perspective: 'side' },
  { id: 'weiss', label: 'Weiß', photo: 'configurator/white', perspective: 'side' },
  { id: 'mattschwarz', label: 'Mattschwarz', photo: 'configurator/matte-black', perspective: 'side' },
] as const;

const sizes = '(max-width: 1000px) 92vw, (min-width: 1750px) 910px, 55vw';

export default function Configurator() {
  const variants = colors.map(({ id, label, photo, perspective }) => ({
    id, label, perspective, image: responsivePhotoData(photo, sizes),
  }));

  return (
    <section className="ce-config ce-editorial-section" id="konfigurator" aria-labelledby="configurator-title">
      <div className="hs-container">
        <PhotoCustomizer
          variants={variants}
          heading={
            <div className="ce-config-heading">
              <SectionIndex index="05">Konfigurator</SectionIndex>
              <h2 className="ce-editorial-title" id="configurator-title">Deine<br className="ce-config-break" /> Vision<span>.</span></h2>
              <p className="ce-editorial-summary">Entdecke fünf Lackierungen für den Porsche 911 GT3 RS.</p>
            </div>
          }
        />
      </div>
    </section>
  );
}
