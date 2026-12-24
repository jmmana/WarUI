/** Sets or removes one id in `aria-describedby`, keeping the others. */
export function setDescribedBy(el: Element, id: string, isOn: boolean): void {
  const ids = (el.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .filter((other) => other && other !== id);
  if (isOn) ids.push(id);
  if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
  else el.removeAttribute('aria-describedby');
}
