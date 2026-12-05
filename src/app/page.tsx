import Anatomy from '@/components/cinematic/Anatomy';
import Atelier from '@/components/cinematic/Atelier';
import CinematicFooter from '@/components/cinematic/CinematicFooter';
import CinematicMotion from '@/components/cinematic/CinematicMotion';
import Collection from '@/components/cinematic/Collection';
import Configurator from '@/components/cinematic/Configurator';
import Contact from '@/components/cinematic/Contact';
import Finale from '@/components/cinematic/Finale';
import Hero from '@/components/cinematic/Hero';
import { ProjectConfigurationProvider } from '@/components/cinematic/ProjectConfiguration';
import Transformation from '@/components/cinematic/Transformation';
import SiteNavigation from '@/components/ui/SiteNavigation';
import './cinematic.css';
import './cinematic-editorial.css';
import './cinematic-config.css';
import './cinematic-atelier.css';
import './cinematic-reflow.css';
import './cinematic-chapters.css';

const navigation = [
  { label: 'Erwachen', href: '#erwachen' },
  { label: 'Anatomie', href: '#anatomie' },
  { label: 'Transformation', href: '#veredelung' },
  { label: 'Kollektion', href: '#kollektion' },
  { label: 'Konfigurator', href: '#konfigurator' },
  { label: 'Atelier', href: '#atelier' },
  { label: 'Finale', href: '#finale' },
];
const projectAction = { label: 'Projekt anfragen', href: '#kontakt' };

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#inhalt">Zum Inhalt</a>
      <SiteNavigation chapterNavigation className="ce-header" items={navigation} action={projectAction} />
      <noscript>
        <style>{'@media (max-width: 1180px) { .ce-header .hs-menu-trigger { display: none; } }'}</style>
        <nav className="ce-static-nav hs-container" aria-label="Filmkapitel">
          {[...navigation, projectAction].map(item => <a key={item.href} href={item.href}>{item.label}</a>)}
        </nav>
      </noscript>
      <CinematicMotion>
        <Hero />
        <Anatomy />
        <Transformation />
        <Collection />
        <ProjectConfigurationProvider>
          <Configurator />
          <Atelier />
          <Finale />
          <Contact />
        </ProjectConfigurationProvider>
      </CinematicMotion>
      <CinematicFooter />
    </>
  );
}
