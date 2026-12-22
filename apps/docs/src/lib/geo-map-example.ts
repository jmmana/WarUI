import type { WarGeoMap } from '@warlockcode/warui';
import type { Control, Example } from './examples.js';

export { inventData, inventPoints, inventRegions } from './geo-map-invented.js';

/** The same map for every framework; `script` shows how the data is given. */
export function geoMapSources(
  attributes = '',
  script = 'map.regions = regions;\n  map.data = data;',
): Example['sources'] {
  return {
    html: `<war-geo-map${attributes}></war-geo-map>\n<script type="module">\n  const map = document.querySelector('war-geo-map');\n  ${script}\n</script>`,
    react: `<WarGeoMap regions={regions} data={data}${attributes} />`,
    angular: `<war-geo-map-angular [regions]="regions" [data]="data"${attributes}></war-geo-map-angular>`,
    vue: `<WarGeoMap :regions="regions" :data="data"${attributes} />`,
    blazor: `<WarGeoMap Regions="regions" Data="data"${attributes} />`,
  };
}

/** Puts a map in `target` with a line that says what was last chosen. */
export async function renderGeoMapExample(
  target: HTMLElement,
  properties: Partial<WarGeoMap>,
): Promise<WarGeoMap> {
  await import('@warlockcode/warui/components/geo-map/war-geo-map');
  const document = target.ownerDocument;
  const map = document.createElement('war-geo-map');
  Object.assign(map, properties);
  const output = document.createElement('p');
  output.setAttribute('aria-live', 'polite');
  map.addEventListener('war-selection-change', (event) => {
    const { selected } = (event as CustomEvent<{ selected: string[] }>).detail;
    output.textContent = `Selected: ${selected.join(', ') || 'nothing'}`;
  });
  target.replaceChildren(map, output);
  await map.updateComplete;
  return map;
}

export const selectControl = (
  name: string,
  label: string,
  values: readonly string[],
): Control => ({
  type: 'select',
  name,
  label,
  default: values[0]!,
  options: values.map((value) => ({ value, label: value })),
});
