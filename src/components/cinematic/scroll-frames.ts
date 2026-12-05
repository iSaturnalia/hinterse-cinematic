export const wipeHalf = .24;

export function scrollFrames(progress: number, count: number) {
  const position = progress * count;
  const boundary = Math.round(position);
  const fraction = Math.max(0, Math.min(1, (position - boundary + wipeHalf) / (wipeHalf * 2)));
  const active = Math.min(count - 1, Math.floor(position));
  if (boundary < 1 || boundary >= count || fraction === 0 || fraction === 1) {
    return { active, base: active, incoming: -1, fraction: 0 };
  }
  return { active, base: boundary - 1, incoming: boundary, fraction };
}

export function frameCenter(index: number, count: number) {
  return (index + .5) / count;
}
