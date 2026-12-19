import type { WarSliderTestableElement } from './slider-testing-types.js';

export function getQueryRoot(el: WarSliderTestableElement): ShadowRoot | HTMLElement {
  const portalRoot = el.getPortalRoot?.();
  if (portalRoot?.querySelector('[role="slider"]')) {
    return portalRoot;
  }
  return el.shadowRoot ?? el;
}


export function getThumbElement(el: WarSliderTestableElement): HTMLElement {
  const root = getQueryRoot(el);
  const thumb =
    root.querySelector<HTMLElement>('[role="slider"]') ??
    el.shadowRoot?.querySelector<HTMLElement>('[role="slider"]');
  if (!thumb) {
    throw new Error('WarSlider accessible role="slider" thumb element not rendered.');
  }
  return thumb;
}


export function getTrackElement(el: WarSliderTestableElement): HTMLElement {
  const root = getQueryRoot(el);
  const thumb = getThumbElement(el);
  const track =
    thumb.closest<HTMLElement>('[part~="track"]') ??
    root.querySelector<HTMLElement>('[part~="track"]') ??
    root.querySelector<HTMLElement>('.track');
  if (!track) {
    throw new Error('WarSlider track element not rendered.');
  }
  return track;
}


export function assertThumbA11y(el: WarSliderTestableElement): void {
  const thumb = getThumbElement(el);
  const role = thumb.getAttribute('role');
  if (role !== 'slider') {
    throw new Error(`Expected thumb role="slider", received "${role}".`);
  }
  const valueNow = thumb.getAttribute('aria-valuenow');
  if (valueNow === null || valueNow === '') {
    throw new Error('Expected thumb aria-valuenow attribute to be populated.');
  }
  if (!thumb.getAttribute('aria-label') && !thumb.getAttribute('aria-labelledby')) {
    throw new Error('Expected thumb to expose an accessible name (aria-label or aria-labelledby).');
  }
}
