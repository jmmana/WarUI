import { getGaugeHost } from './gauge-host.js';
import { GaugeBaseInteraction } from './gauge-base-interaction.js';

/** SVG and image export of the gauge. */
export abstract class GaugeBaseExport extends GaugeBaseInteraction {
  /* ---------- export ---------- */

  /** Standalone SVG of the dial with computed colours inlined. */
  toSVGString(): string {
    const host = getGaugeHost(this);
    const source = this.renderRoot.querySelector('svg');
    if (!source) return '';
    const view = this.ownerDocument.defaultView!;
    const copy = source.cloneNode(true) as SVGElement;
    const originals = source.querySelectorAll<SVGElement>('*');
    copy.querySelectorAll<SVGElement>('*').forEach((node, i) => {
      const style = view.getComputedStyle(originals[i]!);
      for (const name of ['fill', 'stroke', 'stroke-width', 'font-size']) {
        const value = style.getPropertyValue(name);
        if (value) node.setAttribute(name, value);
      }
    });
    copy.querySelector('slot')?.remove();
    const geometry = host.geometry().view;
    if (host.value !== null) {
      const text = this.ownerDocument.createElementNS(
        'http://www.w3.org/2000/svg',
        'text',
      );
      text.textContent = [host.valueText(), host.unit]
        .filter(Boolean)
        .join(' ');
      text.setAttribute('x', String(geometry.x + geometry.width / 2));
      text.setAttribute('y', String(geometry.y + geometry.height / 2));
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('fill', view.getComputedStyle(this).color);
      copy.append(text);
    }
    copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    copy.setAttribute('width', String(Math.round(geometry.width)));
    copy.setAttribute('height', String(Math.round(geometry.height)));
    return copy.outerHTML.replace(/<!--[\s\S]*?-->/g, '');
  }


  async toDataURL(
    options: { type?: string; scale?: number } = {},
  ): Promise<string> {
    return (await import('./image-export.js')).getImageUrl(this, options);
  }


  async downloadImage(
    filename = 'gauge.png',
    options: { type?: string; scale?: number } = {},
  ): Promise<void> {
    return (await import('./image-export.js')).handleImageDownload(this, filename, options);
  }
}
