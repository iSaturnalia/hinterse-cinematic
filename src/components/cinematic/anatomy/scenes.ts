import { responsivePhotoData } from '@/components/ui/ResponsivePhoto';

type Camera = {
  origin: string;
  scale: [number, number];
  x: [number, number];
  xUnit?: 'vw';
  y: [number, number];
  rotation: number;
  exposure: number;
  focus: [number, number];
};

type Detail = { number: string; label: string; title: string; text: string; point: [number, number]; end: [number, number] };

type Shot = {
  id: string;
  photo: Parameters<typeof responsivePhotoData>[0];
  title?: string;
  subtitle?: string;
  camera: Camera;
  mobile: { origin: string; scale: number; y: number };
  detail?: Detail;
};

const shots: Shot[] = [
  { id: 'anatomie-intro', photo: 'hero/porsche-front',
    camera: { origin: '72.5% 43.5%', scale: [1.05, 1.15], x: [-14.5, -16.2], xUnit: 'vw', y: [-27, -16], rotation: 0, exposure: .38, focus: [72.5, 43.5] },
    mobile: { origin: '53% 43%', scale: 1.04, y: -1 } },
  { id: 'scheinwerfer', photo: 'anatomy/01-headlight', title: 'Form', subtitle: 'Präzision in jeder Linie.',
    camera: { origin: '32% 45%', scale: [1.045, 1.18], x: [12, -9], y: [-3, 5], rotation: .35, exposure: .24, focus: [33, 45] },
    mobile: { origin: '34% 49%', scale: 1.07, y: -1.5 },
    detail: { number: '01', label: 'Lichttechnik', title: 'LED-Scheinwerfer', text: 'Vier Lichtpunkte zeichnen die runde Kontur der Frontoptik nach.', point: [34, 43], end: [62, 33] } },
  { id: 'lufteinlaesse', photo: 'anatomy/05-air-intake', title: 'Funktion', subtitle: 'Jedes Detail erfüllt einen Zweck.',
    camera: { origin: '68% 48%', scale: [1.06, 1.14], x: [15, -9], y: [4, -4], rotation: -.8, exposure: .16, focus: [71, 51] },
    mobile: { origin: '73% 55%', scale: 1.055, y: 1 },
    detail: { number: '02', label: 'Aerodynamik', title: 'Seitlicher Lufteinlass', text: 'Der Einlass folgt der Schulter des hinteren Kotflügels.', point: [72, 51], end: [57, 30] } },
  { id: 'heckfluegel', photo: 'anatomy/03-carbon-wing', title: 'Struktur', subtitle: 'Sichtbares Gewebe am Heckflügel.',
    camera: { origin: '60% 36%', scale: [1.08, 1.13], x: [-6, -23], y: [6, 1], rotation: -.55, exposure: .15, focus: [55, 53] },
    mobile: { origin: '63% 41%', scale: 1.055, y: 1 },
    detail: { number: '03', label: 'Carbon', title: 'Carbon-Heckflügel', text: 'Das sichtbare Gewebe betont die flache Seitenplatte des Heckflügels.', point: [55, 54], end: [36, 34] } },
  { id: 'raeder-und-bremsen', photo: 'anatomy/02-wheel-brake', title: 'Performance', subtitle: 'Kontrolle ohne Kompromisse.',
    camera: { origin: '66% 45%', scale: [1.035, 1.19], x: [2, -15], y: [1, 6], rotation: 0, exposure: .21, focus: [65, 43] },
    mobile: { origin: '65% 52%', scale: 1.065, y: -1 },
    detail: { number: '04', label: 'Bremsanlage', title: 'Roter Bremssattel', text: 'Zwischen den schwarzen Speichen werden Bremssattel und gelochte Bremsscheibe sichtbar.', point: [65, 43], end: [43, 26] } },
  { id: 'interieur', photo: 'anatomy/06-cockpit', title: 'Präzision', subtitle: 'Bis ins kleinste Detail.',
    camera: { origin: '34% 55%', scale: [1.035, 1.10], x: [4, -6], y: [0, -8], rotation: .25, exposure: .23, focus: [32, 54] },
    mobile: { origin: '32% 56%', scale: 1.05, y: -1 },
    detail: { number: '05', label: 'Interieur', title: 'Lenkrad und Cockpit', text: 'Griffbereiche und rote Markierungen setzen Akzente im dunklen Cockpit.', point: [35, 54], end: [56, 32] } },
  { id: 'lichtsignatur', photo: 'anatomy/04-rear-light', title: 'Lichtsignatur',
    camera: { origin: '61% 55%', scale: [1.055, 1.105], x: [13, -5], y: [0, -4], rotation: 0, exposure: .24, focus: [61, 58] },
    mobile: { origin: '60% 51%', scale: 1.055, y: 1 },
    detail: { number: '06', label: 'Heckleuchte', title: 'Rotes Leuchtenband', text: 'Das schmale Leuchtenband zeichnet die Breite des Hecks nach.', point: [61, 58], end: [49, 39] } },
];

const motionSizes = 'max(81vw, 165svh)';
export const anatomyShots = shots.map((shot, index) => ({ ...shot, image: responsivePhotoData(shot.photo, index === 0 ? '87vw' : motionSizes) }));
export type AnatomyShot = (typeof anatomyShots)[number];
