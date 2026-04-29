/**
 * Programmatic form-fill must dispatch events that React/Vue listeners observe.
 * Setting `input.value = x` directly bypasses the framework's synthetic event system,
 * so we use the native setter, then dispatch a bubbling 'input' + 'change' pair.
 */
export function setNativeInputValue(
  el: HTMLInputElement | HTMLTextAreaElement,
  value: string,
): void {
  const proto =
    el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
  if (setter) setter.call(el, value);
  else el.value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

export function setSelectValue(el: HTMLSelectElement, value: string): void {
  el.value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

/** Try to find an element by any of several selectors; returns the first hit. */
export function firstMatch<T extends Element = HTMLElement>(
  selectors: readonly string[],
  root: ParentNode = document,
): T | null {
  for (const sel of selectors) {
    const el = root.querySelector<T>(sel);
    if (el) return el;
  }
  return null;
}

/**
 * Fill an input if found AND it's currently empty (don't overwrite user-edited values).
 * Returns 'filled' | 'skipped-not-found' | 'skipped-already-filled'.
 */
export function fillIfEmpty(
  selectors: readonly string[],
  value: string | undefined | null,
): 'filled' | 'skipped-not-found' | 'skipped-already-filled' {
  if (!value) return 'skipped-not-found';
  const el = firstMatch<HTMLInputElement | HTMLTextAreaElement>(selectors);
  if (!el) return 'skipped-not-found';
  if (el.value && el.value.trim().length > 0) return 'skipped-already-filled';
  setNativeInputValue(el, value);
  return 'filled';
}
