import { SectionIndex } from '@/components/ui/Elements';
import { ProjectForm } from './ProjectConfiguration';

export default function Contact() {
  return (
    <section className="ce-contact ce-editorial-section" id="kontakt" aria-labelledby="kontakt-title" tabIndex={-1}>
      <div className="ce-contact-light" aria-hidden="true" />
      <div className="ce-contact-grid hs-container">
        <div className="ce-contact-intro">
          <SectionIndex index="07">Kontakt</SectionIndex>
          <h2 className="ce-editorial-title" id="kontakt-title">Projekt<br /> anfragen<span>.</span></h2>
        </div>
        <ProjectForm />
      </div>
    </section>
  );
}
