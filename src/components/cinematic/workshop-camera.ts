import { gsap } from 'gsap';
import { bindCamera, createCameraTimeline, settleCamera } from './camera-engine';

const desktopCamera = '(min-width: 62.5em) and (min-height: 45em) and (pointer: fine)';
type Profile = 'desktop' | 'touch';

function mountAtelier(section: HTMLElement) {
  const media = gsap.matchMedia(section);
  media.add({
    motion: '(prefers-reduced-motion: no-preference)',
    parallax: '(min-width: 761px)',
  }, ({ conditions }) => {
    if (!conditions?.motion) return;

    for (const spread of section.querySelectorAll('.ce-atelier-spread, .ce-atelier-closing')) {
      gsap.from(spread.querySelectorAll('[data-atelier-reveal]'), {
        y: 16,
        opacity: .65,
        stagger: .09,
        duration: .58,
        ease: 'expo.out',
        scrollTrigger: { trigger: spread.querySelector('h3, .ce-atelier-statement'), start: 'top 88%', once: true },
      });
    }

    for (const rule of section.querySelectorAll('[data-atelier-rule]')) {
      gsap.from(rule, {
        scaleX: .12,
        ease: 'none',
        scrollTrigger: { trigger: rule, start: 'top 96%', end: 'top 67%', scrub: true },
      });
    }

    for (const photo of section.querySelectorAll('.ce-atelier-spread [data-atelier-photo]')) {
      gsap.fromTo(photo.querySelector('[data-atelier-mask]'), { clipPath: 'inset(0 0 78% 0)' }, {
        clipPath: 'inset(0 0 0% 0)',
        ease: 'none',
        scrollTrigger: { trigger: photo, start: 'top 98%', end: 'top 62%', scrub: true },
      });
      if (conditions.parallax) {
        gsap.fromTo(photo.querySelector('img'), { yPercent: -2.35 }, {
          yPercent: 2.35,
          ease: 'none',
          scrollTrigger: { trigger: photo, start: 'top bottom', end: 'bottom top', scrub: true },
        });
      }
    }
  });
  return () => media.revert();
}

function mountFinale(frame: HTMLElement, profile: Profile) {
  const section = frame.closest('.ce-finale')!;
  const exposure = frame.querySelector('.ce-finale-exposure');
  const desktop = profile === 'desktop';
  return gsap.context(() => {
    const timeline = createCameraTimeline()
      .fromTo(exposure, { opacity: desktop ? .41 : .21 }, { opacity: .05, duration: .25 }, 0)
      .fromTo(frame, { scale: desktop ? 1.087 : 1.034 }, { scale: 1, duration: .8 }, .2)
      .to(exposure, { opacity: desktop ? .96 : .54, duration: .47 }, .53);
    settleCamera(bindCamera(timeline, {
      trigger: section,
      start: desktop ? 'top 92%' : 'top 85%',
      end: desktop ? 'top -16%' : 'bottom 22%',
    }, profile));
  }, frame);
}

export function startWorkshopCameras(root: HTMLElement) {
  const media = gsap.matchMedia();
  const frames = root.querySelectorAll<HTMLElement>('.ce-finale-camera, .ce-contact-light');
  const atelier = root.querySelector<HTMLElement>('.ce-atelier');
  const stopAtelier = atelier && mountAtelier(atelier);
  media.add({ desktop: desktopCamera, motion: '(prefers-reduced-motion: no-preference)' }, context => {
    if (!context.conditions?.motion) return;
    const profile = context.conditions.desktop ? 'desktop' : 'touch';
    const mounted: gsap.Context[] = [];
    let active = true;
    const observer = new IntersectionObserver(entries => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting || !(target instanceof HTMLElement)) continue;
        observer.unobserve(target);
        const image = target.querySelector('img');
        if (!image) {
          const section = target.closest('.ce-contact')!;
          mounted.push(gsap.context(() => {
            const glow = createCameraTimeline()
              .fromTo(target, { opacity: 0 }, { opacity: .8, duration: .32 }, 0)
              .to(target, { opacity: .29, duration: .68 }, .32);
            settleCamera(bindCamera(glow, { trigger: section, start: 'top 90%', end: 'top 6%' }, profile));
          }, section));
          continue;
        }
        image.loading = 'eager';
        void image.decode().then(() => {
          if (!active) return;
          mounted.push(mountFinale(target, profile));
        }).catch(() => {
          // A failed image leaves its existing layout and text in place.
        });
      }
    }, { rootMargin: '480px 0px' });
    for (const frame of frames) observer.observe(frame);
    return () => {
      active = false;
      observer.disconnect();
      mounted.forEach(scene => scene.revert());
    };
  }, root);
  return () => {
    stopAtelier?.();
    media.revert();
  };
}
