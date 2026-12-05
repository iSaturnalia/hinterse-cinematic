import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { startEditorialCameras } from './editorial-camera';

export function startCinematicScroll(root: HTMLElement) {
  const stopEditorial = startEditorialCameras(root);
  let active = true;
  void document.fonts.ready.then(() => {
    if (active) ScrollTrigger.refresh();
  });

  return () => {
    active = false;
    stopEditorial();
  };
}
