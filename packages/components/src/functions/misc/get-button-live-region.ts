import { regions } from '../../components/button/button-content.js';

/** One shared live region per document and politeness. */
export function getButtonLiveRegion(
  doc: Document,
  politeness: 'polite' | 'assertive',
): HTMLElement {
  let byDoc = regions.get(doc);
  if (!byDoc) regions.set(doc, (byDoc = new Map<string, HTMLElement>()));
  let region = byDoc.get(politeness);
  if (!region?.isConnected) {
    region = doc.createElement('div');
    region.dataset.warButtonLive = politeness;
    region.setAttribute('aria-live', politeness);
    region.setAttribute('role', politeness === 'polite' ? 'status' : 'alert');
    region.style.cssText =
      'position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
    doc.body.append(region);
    byDoc.set(politeness, region);
  }
  return region;
}
