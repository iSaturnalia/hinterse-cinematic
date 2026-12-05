import { SectionIndex } from '@/components/ui/Elements';
import ResponsivePhoto from '@/components/ui/ResponsivePhoto';
import ComparisonSlider from './ComparisonSlider';

const comparisonSizes = '(max-width: 900px) 92vw, (min-width: 1750px) 1160px, 65vw';

export default function Transformation() {
  return (
    <section className="ce-transformation ce-editorial-section" id="veredelung" aria-labelledby="transformation-title">
      <div className="ce-transformation-grid hs-container">
        <div>
          <SectionIndex index="03">Veredelung</SectionIndex>
          <h2 className="ce-editorial-title" id="transformation-title">
            Vom Original<br />zum Unikat<span>.</span>
          </h2>
          <p className="ce-editorial-summary">
            Graphit, Carbon und rote Akzente zeigen eine mögliche Interpretation des 911&nbsp;GT3&nbsp;RS.
          </p>
        </div>
        <ComparisonSlider
          original={<ResponsivePhoto id="before-after/original-silver" sizes={comparisonSizes} />}
          hinterse={<ResponsivePhoto id="before-after/hinterse-graphite" sizes={comparisonSizes} />}
        />
      </div>
    </section>
  );
}
