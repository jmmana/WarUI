import { resolveColorName, suggestColorNames } from './war-color-picker-i18n-names.js';
import { rec, parsePercent, formatPercent, getMessage } from './war-color-picker-i18n.js';
import { type Host, priv, setAttr } from './war-color-picker-i18n-ui-internals.js';

function ensure<T extends Element>(
  box: Element,
  selector: string,
  make: () => T,
  want: boolean,
): T | undefined {
  const hit = box.querySelector<T>(selector);
  if (!want) {
    hit?.remove();
    return undefined;
  }
  if (hit) return hit;
  const el = make();
  box.append(el);
  return el;
}

/** Creates the colour-name input with its datalist and resolve handlers. */
function createNameInput(host: Host, box: Element): HTMLInputElement {
  const doc = host.ownerDocument;
  const p = priv(host);
  const el = doc.createElement('input');
  el.dataset.i18nName = '';
  el.setAttribute('autocomplete', 'off');
  el.setAttribute('aria-label', 'Color name');
  const list = doc.createElement('datalist');
  list.id = `${p.panelId}-names`;
  box.append(list);
  const resolve = () => {
    const m = resolveColorName(host, el.value);
    if (!m) return;
    p.setColor(`#${m.hex}`);
    (host as unknown as { event(n: string, d: unknown): void }).event(
      'nameResolve',
      { dictionary: m.dictionary, name: m.name, value: m.canonical },
    );
  };
  el.addEventListener('input', () => {
    const names = rec(host).nameAutocomplete
      ? suggestColorNames(host, el.value)
      : [];
    list.replaceChildren(
      ...names.map((n) => {
        const o = doc.createElement('option');
        o.value = n;
        return o;
      }),
    );
    if (names.includes(el.value)) resolve();
  });
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') resolve();
  });
  return el;
}


/** Creates the localized alpha percent input. */
function createAlphaInput(host: Host): HTMLInputElement {
  const doc = host.ownerDocument;
  const p = priv(host);
  const el = doc.createElement('input');
  el.dataset.i18nAlpha = '';
  el.setAttribute('inputmode', 'decimal');
  const commit = () => {
    const f = parsePercent(host, el.value);
    if (f === undefined || f < 0 || f > 1) {
      (host as unknown as { event(n: string, d: unknown): void }).event(
        'invalidInput',
        { value: el.value, field: 'alpha' },
      );
      el.value = formatPercent(host, p.color.a);
      return;
    }
    p.setColor({ ...p.color, a: f });
  };
  el.addEventListener('change', commit);
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') commit();
  });
  return el;
}


export function inputs(host: Host, box: Element): void {
  const doc = host.ownerDocument;
  const r = rec(host);
  const p = priv(host);
  const items = (r.localizedReadout as string[]) ?? [];
  const nameWant = Boolean(r.acceptColorNames);
  const nameInput = ensure(
    box,
    'input[data-i18n-name]',
    () => createNameInput(host, box),
    nameWant,
  );
  if (nameInput) nameInput.setAttribute('list', `${p.panelId}-names`);
  else box.querySelector('datalist')?.remove();
  const alphaIn = ensure(
    box,
    'input[data-i18n-alpha]',
    () => createAlphaInput(host),
    items.includes('alphaInput'),
  );
  if (alphaIn) {
    setAttr(alphaIn, 'aria-label', getMessage(host, 'ch.a.full'));
    if (host.shadowRoot!.activeElement !== alphaIn)
      alphaIn.value = formatPercent(host, p.color.a);
  }
}
