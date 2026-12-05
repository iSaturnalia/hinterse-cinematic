import { sitePath } from '@/site-path';
import manifest from '@/assets/manifest.json';

type PhotoId = {
  [Id in keyof typeof manifest]: (typeof manifest)[Id]['variants'] extends never[] ? never : Id;
}[keyof typeof manifest];

type ResponsivePhotoProps = {
  id: PhotoId;
  sizes: string;
  priority?: boolean;
  className?: string;
};

export function responsivePhotoData(id: PhotoId, sizes: string) {
  const { alt, variants } = manifest[id];
  const defaultVariant = variants[0];

  return {
    alt,
    src: sitePath(defaultVariant.src),
    srcSet: variants.map(({ src, width }) => `${sitePath(src)} ${width}w`).join(', '),
    sizes,
    width: defaultVariant.width,
    height: defaultVariant.height,
  };
}

export default function ResponsivePhoto({ id, sizes, priority = false, className }: ResponsivePhotoProps) {
  return (
    <img
      {...responsivePhotoData(id, sizes)}
      className={className}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
    />
  );
}
