import { html } from 'lit';
import { features, type LayoutHost } from './features.js';
import type { WarColorPickerPanel, WarColorPickerPosition } from './types.js';

const panelDefaults: WarColorPickerPanel[] = [
  'area',
  'hue',
  'alpha',
  'preview',
  'inputs',
  'eyedropper',
  'swatches',
  'insights',
  'gradient',
];
function position(h: LayoutHost): WarColorPickerPosition {
  const vertical = h.sliderOrientation === 'vertical';
  if (
    vertical
      ? h.sliderPosition === 'bottom' || h.sliderPosition === 'top'
      : h.sliderPosition === 'start' || h.sliderPosition === 'end'
  ) {
    h.warn('Incompatible slider position normalized for orientation.');
    return vertical ? 'end' : 'bottom';
  }
  return h.sliderPosition;
}
function panelList(h: LayoutHost): WarColorPickerPanel[] {
  if ((h as unknown as { swatchOnly?: boolean }).swatchOnly)
    return ['swatches'];
  let list = h.panels
    ? [...h.panels]
    : h.size === 'expanded'
      ? ([
          'area',
          'hue',
          ...(h.showAlpha ? ['alpha'] : []),
          'preview',
          'inputs',
        ] as WarColorPickerPanel[])
      : ([
          'area',
          'hue',
          ...(h.showAlpha ? ['alpha'] : []),
        ] as WarColorPickerPanel[]);
  if (list.length === 0) {
    h.warn('Empty panels fall back to area and hue.');
    list = ['area', 'hue'];
  }
  if (h.variant !== 'square') list = list.filter((p) => p !== 'hue');
  const known = list.filter((p) => {
    if (panelDefaults.includes(p)) return true;
    h.warn(`Unknown panel: ${String(p)}`);
    return false;
  });
  if (new Set(known).size !== known.length)
    h.warn('Duplicate panels are ignored.');
  const ordered = [...new Set([...h.panelOrder, ...panelDefaults])].filter(
    (p) => known.includes(p),
  );
  // Position changes DOM order as well as layout; an explicit order takes precedence.
  if (
    !h.panelOrder.length &&
    (position(h) === 'top' || position(h) === 'start')
  ) {
    return [
      ...ordered.filter((p) => p === 'hue' || p === 'alpha'),
      ...ordered.filter((p) => p !== 'hue' && p !== 'alpha'),
    ];
  }
  return ordered;
}

function extra(h: LayoutHost, panel: string) {
  if (panel === 'preview')
    return html`<section
      data-panel=${panel}
      class="preview"
      aria-label=${`Preview ${h.currentValue}`}
    >
      <canvas data-paint="preview" aria-hidden="true"></canvas>
    </section>`;
  if (panel === 'eyedropper')
    return html`<section
      data-panel=${panel}
      class="eyedropper"
      aria-label="Eyedropper"
    >
      ${features.intel?.eyedropper(h as never)}<slot name="eyedropper"></slot>
    </section>`;
  return undefined;
}
features.layout = { panelList, position, extra };
