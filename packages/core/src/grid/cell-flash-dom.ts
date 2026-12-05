import type { FlashPaint } from './cell-flash.js';

/**
 * Flash styles driven by tokens, so themes can change them without JavaScript.
 * Colour is never the only cue: flashing cells also get an outline, and under
 * prefers-reduced-motion the highlight is static (no animation, no fade).
 * Defaults keep dark text on light highlights above 4.5:1 contrast.
 */
export const cellFlashCss = `
[data-war-flash]:not([data-war-flash='custom']) {
  --war-flash-current: var(--war-flash-neutral, #ffe58a);
  color: var(--war-flash-fg, #1a1a1a);
  background-color: var(--war-flash-current);
  outline: 2px solid var(--war-flash-outline, #5c4a00);
  outline-offset: -2px;
  animation: war-flash-fade var(--war-fade-duration, 1000ms) ease-out
    var(--war-flash-duration, 500ms) both;
}
[data-war-flash='up'] { --war-flash-current: var(--war-flash-up, #b7ebc6); outline-color: var(--war-flash-up-outline, #0b5c1f); }
[data-war-flash='down'] { --war-flash-current: var(--war-flash-down, #f7c1c1); outline-color: var(--war-flash-down-outline, #8c1212); outline-style: dashed; }
[data-war-flash-restart='2'] { animation-name: war-flash-fade-b; }
@keyframes war-flash-fade { from { background-color: var(--war-flash-current); } to { background-color: transparent; outline-color: transparent; } }
@keyframes war-flash-fade-b { from { background-color: var(--war-flash-current); } to { background-color: transparent; outline-color: transparent; } }
@media (prefers-reduced-motion: reduce) {
  [data-war-flash] { animation: none; }
}
[data-war-flash][data-war-flash-static] { animation: none; }
.war-flash-indicator { margin-inline-start: 0.25em; font-size: 0.85em; }
.war-flash-indicator .war-flash-hidden {
  position: absolute; width: 1px; height: 1px; overflow: hidden;
  clip-path: inset(50%); white-space: nowrap;
}
`;

function clearClasses(el: HTMLElement): void {
  const added = el.getAttribute('data-war-flash-classes');
  if (added) for (const c of added.split(' ')) el.classList.remove(c);
  el.removeAttribute('data-war-flash-classes');
}

/**
 * Applies or clears a flash on a cell element. Animation restarts alternate
 * between two identical keyframe names, so no forced reflow is needed.
 */
export function paintFlashElement(
  el: HTMLElement,
  paint: FlashPaint | undefined,
): void {
  const old = el.querySelector(':scope > .war-flash-indicator');
  if (!paint) {
    el.removeAttribute('data-war-flash');
    el.removeAttribute('data-war-flash-restart');
    el.removeAttribute('data-war-flash-static');
    el.style.removeProperty('--war-flash-duration');
    el.style.removeProperty('--war-fade-duration');
    clearClasses(el);
    old?.remove();
    return;
  }
  el.setAttribute('data-war-flash', paint.custom ? 'custom' : paint.direction);
  el.setAttribute('data-war-flash-restart', String((paint.restart % 2) + 1));
  if (paint.reducedMotion) el.setAttribute('data-war-flash-static', '');
  else el.removeAttribute('data-war-flash-static');
  el.style.setProperty('--war-flash-duration', `${paint.flashDuration}ms`);
  el.style.setProperty('--war-fade-duration', `${paint.fadeDuration}ms`);
  clearClasses(el);
  const added = paint.classes.filter((c) => !el.classList.contains(c));
  for (const c of added) el.classList.add(c);
  if (added.length) el.setAttribute('data-war-flash-classes', added.join(' '));
  old?.remove();
  if (paint.indicator) {
    const doc = el.ownerDocument;
    const span = doc.createElement('span');
    span.className = 'war-flash-indicator';
    const glyph = doc.createElement('span');
    glyph.setAttribute('aria-hidden', 'true');
    glyph.textContent = paint.indicator.glyph;
    const text = doc.createElement('span');
    text.className = 'war-flash-hidden';
    text.textContent = paint.indicator.text;
    span.append(glyph, text);
    el.append(span);
  }
}
