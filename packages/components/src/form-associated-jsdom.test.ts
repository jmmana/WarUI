// @vitest-environment jsdom
/// <reference types="vite/client" />
// jsdom ships an incomplete ElementInternals: every form-associated element must render, take part
// in a form and be found by shadow-DOM queries with zero errors (#3879).
import { screen } from 'shadow-dom-testing-library';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

const sources = import.meta.glob<string>(['./components/*/*.ts', '!./components/*/*.test.ts'], {
  query: '?raw',
  import: 'default',
  eager: true,
});
const entries = import.meta.glob(['./components/*/war-*.ts', '!./components/*/*.test.ts']);
const getFolder = (path: string): string => path.split('/')[2] ?? '';
/** Folders whose sources declare a form-associated element: derived from the code. */
const formFolders = [
  ...new Set(
    Object.entries(sources)
      .filter(([, text]) => /static (readonly )?(get )?formAssociated\b|extends FormAssociatedMixin\(/.test(text))
      .map(([path]) => getFolder(path)),
  ),
];

const registered = new Map<string, { folder: string; constructor: CustomElementConstructor }>();
let currentFolder = '';
const originalDefine = customElements.define.bind(customElements);
customElements.define = (tag, constructor, options) => {
  registered.set(tag, { folder: currentFolder, constructor });
  originalDefine(tag, constructor, options);
};
for (const [path, load] of Object.entries(entries)) {
  if (!formFolders.includes(getFolder(path))) continue;
  currentFolder = getFolder(path);
  await load();
}
await import('./components/modal/war-modal.js');
// The public full entry: without it autocomplete's checkValidity throws in browsers too.
await import('./autocomplete.js');

const formTags = [...registered]
  .filter(([, entry]) => (entry.constructor as unknown as { formAssociated?: boolean }).formAssociated)
  .map(([tag]) => tag)
  .sort();

const errors: unknown[] = [];
const recordError = (event: ErrorEvent): void => void errors.push(event.error ?? event.message);
beforeAll(() => {
  window.addEventListener('error', recordError);
  vi.spyOn(console, 'error').mockImplementation((...values) => void errors.push(values));
});
afterAll(() => {
  window.removeEventListener('error', recordError);
  vi.restoreAllMocks();
});
afterEach(() => {
  document.body.replaceChildren();
  errors.length = 0;
});

type Control = HTMLElement & {
  updateComplete: Promise<unknown>;
  checkValidity?: () => unknown;
  reportValidity?: () => unknown;
  required?: boolean;
  disabled?: boolean;
};
/** Waits for the element's updates and for the features it loads on demand. */
async function renderSettled(element: Control): Promise<void> {
  await element.updateComplete;
  await vi.dynamicImportSettled();
  await element.updateComplete;
}

describe('form-associated elements under jsdom', () => {
  it('finds at least one element in every folder that declares one', () => {
    const covered = new Set(formTags.map((tag) => registered.get(tag)?.folder));
    expect(formFolders.filter((folder) => !covered.has(folder))).toEqual([]);
  });

  it.each(formTags)('%s renders and takes part in a form without errors', async (tag) => {
    const form = document.createElement('form');
    const element = document.createElement(tag) as Control;
    element.setAttribute('name', 'field');
    form.append(element);
    document.body.append(form);
    await renderSettled(element);
    element.required = true;
    await renderSettled(element);
    element.checkValidity?.();
    element.reportValidity?.();
    element.disabled = true;
    await renderSettled(element);
    element.disabled = false;
    form.reset();
    await renderSettled(element);
    element.remove();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(errors).toEqual([]);
  });

  it('finds button, switch, text box and open modal through their shadow roots', async () => {
    document.body.innerHTML = `
      <war-button>Save</war-button>
      <war-switch aria-label="Notifications">Notifications</war-switch>
      <war-text-box label="Full name"></war-text-box>
      <war-modal open heading="Delete file">This cannot be undone.</war-modal>`;
    for (const element of document.body.children) await renderSettled(element as Control);
    expect(screen.getByShadowRole('button', { name: 'Save' })).toBeTruthy();
    expect(screen.getByShadowRole('switch', { name: 'Notifications' })).toBeTruthy();
    expect(screen.getByShadowRole('textbox', { name: 'Full name' })).toBeTruthy();
    expect(screen.getByShadowLabelText('Full name')).toBeTruthy();
    expect(screen.getByShadowRole('dialog', { name: 'Delete file' })).toBeTruthy();
    expect(errors).toEqual([]);
  });
});
