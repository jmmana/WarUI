import type { WarGeoMap, WarGeoMessages } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import {
  geoMapSources,
  inventData,
  inventRegions,
  renderGeoMapExample,
} from '../../lib/geo-map-example.js';

const regions = inventRegions();

/** `key=text` per line; a line without a key is ignored. */
function readOverrides(text: string): WarGeoMessages {
  return Object.fromEntries(
    text
      .split(';')
      .map((entry) => entry.split('='))
      .filter(([key, value]) => key?.trim() && value?.trim())
      .map(([key, value]) => [key!.trim(), value!.trim()]),
  );
}

/** A labelled control inside the demo, so that the map is not replaced. */
function createField<T extends HTMLInputElement | HTMLSelectElement>(
  label: string,
  field: T,
  apply: (field: T) => void,
): HTMLLabelElement {
  const element = field.ownerDocument.createElement('label');
  element.append(`${label} `, field);
  field.addEventListener('change', () => apply(field));
  return element;
}

function createSelect(
  doc: Document,
  values: readonly string[],
): HTMLSelectElement {
  const select = doc.createElement('select');
  for (const value of values) {
    const option = doc.createElement('option');
    option.textContent = value;
    select.append(option);
  }
  return select;
}

function createControls(map: WarGeoMap): HTMLElement {
  const doc = map.ownerDocument;
  const box = doc.createElement('div');
  box.style.cssText = 'display:flex;flex-wrap:wrap;gap:0.75rem';
  const toggle = doc.createElement('input');
  toggle.type = 'checkbox';
  toggle.checked = true;
  const editor = doc.createElement('input');
  editor.style.maxInlineSize = '100%';
  box.append(
    createField(
      'Locale',
      createSelect(doc, ['en-US', 'de-DE', 'ar-EG', 'ja-JP', 'fr-FR']),
      (field) => (map.locale = field.value),
    ),
    createField(
      'Unit system',
      createSelect(doc, ['auto', 'metric', 'imperial']),
      (field) => (map.unitSystem = field.value as 'auto'),
    ),
    createField('mirrorToolbarKeys', toggle, (field) => {
      map.mirrorToolbarKeys = field.checked;
    }),
    createField(
      'Message override editor (key=text; key=text)',
      editor,
      (field) => {
        map.a11yMessages = readOverrides(field.value);
      },
    ),
  );
  return box;
}

async function loadTexts(): Promise<void> {
  await Promise.all([
    import('@warlockcode/warui/components/geo-map/geo-map-messages-de'),
    import('@warlockcode/warui/components/geo-map/geo-map-messages-ar'),
    import('@warlockcode/warui/components/geo-map/geo-map-messages-ja'),
  ]);
}

const example: Example = {
  featureId: 'GEOM-A22-F27',
  title: 'Localized accessibility texts and keys',
  description:
    'Names, live messages, help and table follow the locale. The German, Arabic and Japanese texts are machine-made and not reviewed.',
  expectedBehavior:
    'Changing the locale renames everything on the same map. Arabic reads right to left and the toolbar arrows follow what is seen, while the map arrow keys still pan west and east. Texts a language lacks fall back to English and are listed.',
  element: 'war-geo-map',
  status: 'stable',
  controls: [],
  sources: geoMapSources(
    ' locale="ar-EG" unit-system="metric"',
    "await import('@warlockcode/warui/components/geo-map/geo-map-messages-ar.js');\n  map.a11yMessages = { geoMapZoomIn: 'تقريب' };\n  map.onMissingTranslation = (key, locale) => console.warn(locale, key);\n  map.regions = regions;\n  map.data = data;",
  ),
  async render(target) {
    await loadTexts();
    const doc = target.ownerDocument;
    const log = doc.createElement('ul');
    log.setAttribute('aria-label', 'Missing translation log');
    const map: WarGeoMap = await renderGeoMapExample(target, {
      regions,
      data: inventData(regions),
      table: 'toggle',
      locale: 'en-US',
      unitSystem: 'auto',
      a11y: { announcements: { apiMoves: true } },
      onMissingTranslation: (key, locale) => {
        const item = doc.createElement('li');
        item.textContent = `${locale}: ${key}`;
        log.append(item);
      },
    });
    target.prepend(createControls(map));
    target.append(log);
  },
};

export default example;
