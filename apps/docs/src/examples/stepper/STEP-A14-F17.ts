import { warStepperFilterApi } from '@warlockcode/warui';
import snapshot from '../../lib/stepper-api.generated.json';
import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample('STEP-A14-F17', 'Generated API Reference', 'Inspect declarations from the current workspace. Undocumented entries are explicitly identified; historical releases are not available.', {
  setup: ({ stage, doc }) => {
    const label = doc.createElement('label'); label.append('Search API ');
    const search = doc.createElement('input'); search.type = 'search'; label.append(search);
    const categoryLabel = doc.createElement('label'); categoryLabel.append('Category ');
    const category = doc.createElement('select');
    for (const value of ['all', 'export', 'property', 'method', 'fires', 'csspart', 'slot']) category.add(Object.assign(document.createElement('option'), { value: value, textContent: value }));
    categoryLabel.append(category);
    const deprecatedLabel = doc.createElement('label'); deprecatedLabel.append('Show deprecated ');
    const deprecated = doc.createElement('input'); deprecated.type = 'checkbox'; deprecatedLabel.append(deprecated);
    const version = doc.createElement('p'); version.textContent = 'Version: workspace (no historical release snapshots available).';
    const count = doc.createElement('p'); count.setAttribute('role', 'status');
    const table = doc.createElement('table');
    const update = () => {
      table.replaceChildren(); const caption = table.createCaption(); caption.textContent = 'WarStepper generated public API';
      const head = table.createTHead().insertRow();
      for (const title of ['Name', 'Kind', 'Type', 'Default', 'Description']) { const th = doc.createElement('th'); th.scope = 'col'; th.textContent = title; head.append(th); }
      const body = table.createTBody();
      const entries = warStepperFilterApi(snapshot.entries, search.value, category.value, deprecated.checked);
      for (const entry of entries) { const row = body.insertRow(); for (const value of [entry.name, entry.category, entry.type, entry.default ?? '—', entry.description || 'Documentation required']) row.insertCell().textContent = value; }
      count.textContent = `${entries.length} API entries`;
    };
    search.addEventListener('input', update); category.addEventListener('change', update); deprecated.addEventListener('change', update);
    stage.append(label, categoryLabel, deprecatedLabel, version, count, table); update();
  },
  code: 'node tools/stepper/api-reference.mjs\nnode tools/stepper/api-reference.mjs --check',
});
