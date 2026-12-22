/// <reference types="vite/client" />
// Every form-associated element is submitted inside a form with only its own entry imported, so no
// optional feature is loaded: nothing may throw (#3877).
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

// happy-dom has no ElementInternals: give the elements the calls they report to their form with.
function createInternals(host: HTMLElement): ElementInternals {
  let flags: ValidityStateFlags = {};
  const isValid = (): boolean => !Object.values(flags).some(Boolean);
  const check = (): boolean => {
    if (!isValid())
      host.dispatchEvent(new Event('invalid', { cancelable: true }));
    return isValid();
  };
  return {
    states: new Set<string>(),
    labels: [],
    willValidate: true,
    validationMessage: '',
    get form() {
      return host.closest('form');
    },
    get validity() {
      return { ...flags, valid: isValid() };
    },
    setFormValue: () => {},
    setValidity: (next: ValidityStateFlags) => (flags = next),
    checkValidity: check,
    reportValidity: check,
  } as unknown as ElementInternals;
}
HTMLElement.prototype.attachInternals = function (this: HTMLElement) {
  return createInternals(this);
};

const sources = import.meta.glob<string>(
  ['./components/*/*.ts', '!./components/*/*.test.ts'],
  { query: '?raw', import: 'default', eager: true },
);
const entries = import.meta.glob([
  './components/*/war-*.ts',
  '!./components/*/*.test.ts',
]);
const getFolder = (path: string): string => path.split('/')[2] ?? '';
/** Folders whose sources declare a form-associated element: derived from the code. */
const formFolders = [
  ...new Set(
    Object.entries(sources)
      .filter(([, text]) =>
        /static (readonly |override )*(get )?formAssociated\b|extends FormAssociatedMixin\(/.test(
          text,
        ),
      )
      .map(([path]) => getFolder(path)),
  ),
];

const registered = new Map<string, { folder: string; isForm: boolean }>();
let currentFolder = '';
const originalDefine = customElements.define.bind(customElements);
customElements.define = (tag, constructor, options) => {
  const { formAssociated } = constructor as { formAssociated?: boolean };
  registered.set(tag, { folder: currentFolder, isForm: !!formAssociated });
  originalDefine(tag, constructor, options);
};
for (const [path, load] of Object.entries(entries)) {
  if (!formFolders.includes(getFolder(path))) continue;
  currentFolder = getFolder(path);
  await load();
}
const formTags = [...registered]
  .filter(([, entry]) => entry.isForm)
  .map(([tag]) => tag)
  .sort();

const errors: unknown[] = [];
const recordError = (event: ErrorEvent): void => {
  errors.push(event.error ?? event.message);
  event.preventDefault();
};
beforeAll(() => {
  window.addEventListener('error', recordError);
  vi.spyOn(console, 'error').mockImplementation(
    (...values) => void errors.push(values),
  );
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
};

async function submit(form: HTMLFormElement, element: Control): Promise<void> {
  await element.updateComplete;
  element.checkValidity?.();
  element.reportValidity?.();
  form.requestSubmit();
  await element.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 0));
}

describe('form-associated elements submitted without optional features', () => {
  it('covers every folder that declares one', () => {
    const covered = new Set(formTags.map((tag) => registered.get(tag)?.folder));
    expect(formFolders.filter((folder) => !covered.has(folder))).toEqual([]);
  });

  it.each(formTags)('%s submits inside a form without errors', async (tag) => {
    const form = document.createElement('form');
    let submits = 0;
    form.addEventListener('submit', (event) => {
      submits += 1;
      event.preventDefault();
    });
    const element = document.createElement(tag) as Control;
    element.setAttribute('name', 'field');
    form.append(element);
    document.body.append(form);
    await submit(form, element);
    element.required = true;
    await submit(form, element);
    expect(submits).toBeGreaterThan(0);
    expect(errors).toEqual([]);
  });
});
