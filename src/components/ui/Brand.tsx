import { sitePath } from '@/site-path';
import VelocityMark from './VelocityMark';

export default function Brand({ href = '/', className = '' }: { href?: string; className?: string }) {
  return (
    <a className={`hs-brand ${className}`} href={sitePath(href)} aria-label="HINTERSE — Startseite">
      <VelocityMark />
      <span>HINTERSE</span>
    </a>
  );
}
