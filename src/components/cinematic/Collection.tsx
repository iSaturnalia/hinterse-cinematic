import { SectionIndex } from '@/components/ui/Elements';
import ResponsivePhoto from '@/components/ui/ResponsivePhoto';
import CollectionRail from './CollectionRail';

const vehicles = [
  { make: 'Porsche', model: '911 GT3 RS', photo: 'collection/01-porsche-911-gt3-rs' },
  { make: 'BMW', model: 'M4 Competition G82', photo: 'collection/02-bmw-m4-competition' },
  { make: 'Mercedes-AMG', model: 'GT Black Series', photo: 'collection/03-mercedes-amg-gt-black-series' },
  { make: 'Audi', model: 'RS 6 Avant C8', photo: 'collection/04-audi-rs6-avant' },
] as const;

export default function Collection() {
  return (
    <section className="ce-collection ce-editorial-section" id="kollektion" aria-labelledby="collection-title">
      <div className="ce-collection-stage hs-container">
        <CollectionRail
          count={vehicles.length}
          heading={
            <div>
              <SectionIndex index="04">Fahrzeuge</SectionIndex>
              <h2 className="ce-editorial-title" id="collection-title">Die Kollektion<span>.</span></h2>
            </div>
          }
        >
          {vehicles.map(({ make, model, photo }, index) => (
            <li className="ce-collection-card" key={photo}>
              <figure>
                <div className="ce-collection-media">
                  <ResponsivePhoto id={photo} sizes="(max-width: 700px) 81vw, (min-width: 1750px) 990px, 57vw" />
                  <div className="ce-collection-light" aria-hidden="true" />
                </div>
                <figcaption>
                  <span className="ce-collection-number">{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <p className="ce-collection-make">{make}</p>
                    <h3>{model}</h3>
                  </div>
                </figcaption>
              </figure>
            </li>
          ))}
        </CollectionRail>
      </div>
    </section>
  );
}
