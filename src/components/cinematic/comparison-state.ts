export function renderComparisonSplit(stage: HTMLElement, input: HTMLInputElement, original: number) {
  input.valueAsNumber = original;
  stage.style.setProperty('--split', `${original}%`);
  input.setAttribute('aria-valuetext', `${original} Prozent Original, ${100 - original} Prozent HINTERSE`);
}
