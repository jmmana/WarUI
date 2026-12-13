import './autocomplete-feature-all.js';
import { afterEach, describe, expect, it } from 'vitest';
import {
  autoCompleteFlattenTree,
  autoCompleteNodeSelectable,
  autoCompleteVisibleTreeRows,
} from './autocomplete-tree.js';
import { WarAutocomplete } from './war-autocomplete.js';

type N = { id: string; name: string; children?: N[]; lazy?: boolean };
const data = (): N[] => [
  {
    id: 'co',
    name: 'Colombia',
    children: [
      { id: 'bog', name: 'Bogota' },
      { id: 'med', name: 'Medellin' },
    ],
  },
  { id: 'mx', name: 'Mexico', children: [{ id: 'cdmx', name: 'Mexico City' }] },
];
async function create(
  setup: (el: WarAutocomplete) => void,
): Promise<WarAutocomplete> {
  const el = new WarAutocomplete();
  el.textField = 'name';
  el.valueField = 'id';
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  el.show();
  await el.updateComplete;
  return el;
}
const rows = (el: WarAutocomplete) =>
  [...el.shadowRoot!.querySelectorAll('[role=option]')].map((r) =>
    r.textContent.replace(/[\s ▸▾]+/g, ' ').trim(),
  );
afterEach(() => document.body.replaceChildren());

describe('A06 tree', () => {
  it('flatten, visible and selectable helpers', () => {
    const flat = autoCompleteFlattenTree(data(), {
      childrenField: 'children',
      keyField: 'id',
      labelField: 'name',
    });
    expect(flat.map((r) => r.key)).toEqual(['co', 'bog', 'med', 'mx', 'cdmx']);
    expect(
      autoCompleteVisibleTreeRows(flat, new Set(), undefined).map((r) => r.key),
    ).toEqual(['co', 'mx']);
    expect(
      autoCompleteVisibleTreeRows(flat, new Set(), new Set(['bog'])).map(
        (r) => r.key,
      ),
    ).toEqual(['co', 'bog']);
    expect(autoCompleteNodeSelectable(flat[0]!, 'leaves')).toBe(false);
    expect(autoCompleteNodeSelectable(flat[1]!, 'leaves')).toBe(true);
  });
  it('F20 renders collapsed and expands on toggle', async () => {
    const el = await create((e) => {
      e.treeData = data();
    });
    expect(rows(el)).toEqual(['Colombia', 'Mexico']);
    let fired = '';
    el.addEventListener('war-node-expand', (e) => {
      fired = (e as CustomEvent<{ key: string }>).detail.key;
    });
    el.toggleTreeNode('co');
    await el.updateComplete;
    expect(fired).toBe('co');
    expect(rows(el)).toEqual(['Colombia', 'Bogota', 'Medellin', 'Mexico']);
  });
  it('F21 keeps ancestors of matches; F22 flat shows the path', async () => {
    const el = await create((e) => {
      e.treeData = data();
    });
    el.setInput('bog');
    await el.updateComplete;
    expect(rows(el)).toEqual(['Colombia', 'Bogota']);
    el.treeFilterMode = 'flat';
    el.showNodePath = true;
    await el.updateComplete;
    expect(rows(el)).toEqual(['BogotaColombia']);
  });
  it('F23 leaves only: choosing a branch expands it', async () => {
    const el = await create((e) => {
      e.treeData = data();
      e.selectableNodeKind = 'leaves';
    });
    el.shadowRoot!.querySelector<HTMLElement>('[role=option]')!.click();
    await el.updateComplete;
    expect(el.expandedNodeKeys).toEqual(['co']);
  });
  it('F24 lazy children load on first expand', async () => {
    const el = await create((e) => {
      e.hasChildrenField = 'lazy';
      e.treeData = [{ id: 'r', name: 'Root', lazy: true }];
      e.loadNodeChildren = () => Promise.resolve([{ id: 'k', name: 'Kid' }]);
    });
    el.toggleTreeNode('r');
    await new Promise((r) => setTimeout(r, 200));
    await el.updateComplete;
    expect(rows(el)).toEqual(['Root', 'Kid']);
  });
});

describe('A06 group select all', () => {
  it('F25 header checkbox selects and clears a group', async () => {
    const el = await create((e) => {
      e.options = [
        { name: 'A', g: 'x' },
        { name: 'B', g: 'x' },
        { name: 'C', g: 'y' },
      ];
      e.groupBy = 'g';
      e.multiple = true;
      e.groupSelectAll = true;
      e.valueField = 'name';
    });
    const box = () =>
      el.shadowRoot!.querySelector<HTMLElement>('[part~=group-select]')!;
    expect(box().getAttribute('aria-checked')).toBe('false');
    let n = 0;
    el.addEventListener('war-group-selection-change', () => n++);
    box().click();
    await el.updateComplete;
    expect(el.selection).toEqual(['A', 'B']);
    expect(box().getAttribute('aria-checked')).toBe('true');
    el.deselectGroup('x');
    await el.updateComplete;
    expect(el.selection).toEqual([]);
    expect(n).toBe(2);
  });
});

describe('A07 tag overflow, popup and drag', () => {
  const mk = (extra: (e: WarAutocomplete) => void) =>
    create((e) => {
      e.options = ['a', 'b', 'c', 'd'].map((n) => ({ name: n, id: n }));
      e.multiple = true;
      e.maxVisibleTags = 1;
      e.value = '';
      extra(e);
    });
  it('F11 popup lists hidden tags and removes one', async () => {
    const el = await mk((e) => {
      e.overflowPopup = true;
    });
    el.setValues(['a', 'b', 'c']);
    await el.updateComplete;
    const chip = el.shadowRoot!.querySelector<HTMLElement>(
      '[part~=tag-overflow]',
    )!;
    expect(chip.textContent.trim()).toBe('+2');
    chip.click();
    await el.updateComplete;
    const items = () => el.shadowRoot!.querySelectorAll('[part=overflow-item]');
    expect(items()).toHaveLength(2);
    items()[0]!.querySelector<HTMLElement>('[part=tag-remove]')!.click();
    await el.updateComplete;
    expect(el.overflowPopupOpen).toBe(true);
    expect(items()).toHaveLength(1);
  });
  it('F17 dropping a tag reorders and fires tag-reorder', async () => {
    const el = await mk((e) => {
      e.maxVisibleTags = undefined;
      e.reorderable = true;
    });
    el.setValues(['a', 'b', 'c']);
    await el.updateComplete;
    let detail: unknown;
    el.addEventListener('war-tag-reorder', (e) => {
      detail = (e as CustomEvent).detail;
    });
    const tags = el.shadowRoot!.querySelectorAll<HTMLElement>(
      '[part~=tag][data-index]',
    );
    tags[0]!.dispatchEvent(new Event('dragstart'));
    tags[2]!.dispatchEvent(new Event('drop', { cancelable: true }));
    await el.updateComplete;
    expect(detail).toEqual({ oldIndex: 0, newIndex: 2 });
    expect(el.selection).toEqual(['b', 'c', 'a']);
  });
});

describe('A07 resolveValues', () => {
  it('F25 resolves labels for values missing from the options', async () => {
    const el = await create((e) => {
      e.multiple = true;
      e.options = [];
      e.valueField = 'id';
      e.resolveValues = (ids) =>
        new Promise((r) =>
          setTimeout(
            () =>
              r(
                ids
                  .filter((i) => i === 17)
                  .map((id) => ({ id, name: 'Seventeen' })),
              ),
            100,
          ),
        );
    });
    el.setValues([17, 99]);
    await el.updateComplete;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll('[part~=tag-pending]')).toHaveLength(
      2,
    );
    await new Promise((r) => setTimeout(r, 200));
    await el.updateComplete;
    const txt = [...el.shadowRoot!.querySelectorAll('[part~=tag]')].map((t) =>
      t.textContent.replace('×', '').trim(),
    );
    expect(txt).toEqual(['Seventeen', '99']);
  });
});

describe('A08 tokens', () => {
  const mk = (extra: (e: WarAutocomplete) => void) =>
    create((e) => {
      e.multiple = true;
      e.freeSolo = true;
      e.options = [];
      extra(e);
    });
  const key = (el: WarAutocomplete, init: KeyboardEventInit) =>
    el.shadowRoot!.querySelector('input')!.dispatchEvent(
      new KeyboardEvent('keydown', {
        bubbles: true,
        cancelable: true,
        ...init,
      }),
    );
  it('F22 recall moves the last token back into the input', async () => {
    const el = await mk((e) => {
      e.backspaceMode = 'recall';
    });
    el.setValues(['new', 'york']);
    await el.updateComplete;
    key(el, { key: 'Backspace' });
    await el.updateComplete;
    expect(el.selection).toEqual(['new']);
    expect(el.shadowRoot!.querySelector('input')!.value).toBe('york');
  });
  it('F22 undoTokenize restores the previous tokens and text', async () => {
    const el = await mk((e) => {
      e.undoTokenize = true;
    });
    el.tokenize('a, b');
    await el.updateComplete;
    expect(el.selection).toEqual(['a', 'b']);
    key(el, { key: 'z', ctrlKey: true });
    await el.updateComplete;
    expect(el.selection).toEqual([]);
    expect(el.shadowRoot!.querySelector('input')!.value).toBe('a, b');
  });
  it('F14 big paste waits for confirmation', async () => {
    const el = await mk((e) => {
      e.pastePreviewThreshold = 2;
    });
    el.setValues(['a']);
    expect(el.tokenize('a, b, b, c')).toBe(0);
    await el.updateComplete;
    el.show();
    await el.updateComplete;
    const status = [
      ...el.shadowRoot!.querySelectorAll('[part=paste-status]'),
    ].map((s) => s.textContent);
    expect(status).toEqual(['existing', 'new', 'duplicate', 'new']);
    expect(el.confirmPastePreview()).toBe(2);
    expect(el.selection).toEqual(['a', 'b', 'c']);
  });
  it('F19 double click edits a created token through the pipeline', async () => {
    const el = await mk((e) => {
      e.editableTokens = 'created';
    });
    el.createItem('reasearch');
    await el.updateComplete;
    el.shadowRoot!.querySelector('[part~=tag]')!.dispatchEvent(
      new Event('dblclick'),
    );
    await el.updateComplete;
    const edit =
      el.shadowRoot!.querySelector<HTMLInputElement>('[part=tag-edit]')!;
    edit.value = 'research';
    edit.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    await el.updateComplete;
    expect(el.selection).toEqual(['research']);
  });
});

describe('A09 ghost direction and touch', () => {
  const ghost = async (extra: (e: WarAutocomplete) => void) => {
    const el = new WarAutocomplete();
    el.options = ['Cairo', 'Casablanca'];
    el.autofill = 'ghost';
    extra(el);
    document.body.append(el);
    await el.updateComplete;
    const f = el.shadowRoot!.querySelector<HTMLInputElement>('[part=input]')!;
    f.value = 'Cai';
    f.dispatchEvent(
      new InputEvent('input', { bubbles: true, inputType: 'insertText' }),
    );
    await el.updateComplete;
    return { el, f };
  };
  const press = async (
    el: WarAutocomplete,
    f: HTMLInputElement,
    key: string,
  ) => {
    f.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    );
    await el.updateComplete;
  };
  it('F22 in RTL the accept key is ArrowLeft', async () => {
    const { el, f } = await ghost((e) => {
      e.dir = 'rtl';
    });
    expect(
      el.shadowRoot!.querySelector('[part=ghost]')?.getAttribute('dir'),
    ).toBe('rtl');
    await press(el, f, 'ArrowRight');
    expect(el.inputValue).toBe('Cai');
    await press(el, f, 'ArrowLeft');
    expect(el.inputValue).toBe('Cairo');
  });
  it('F23 ghostTapToAccept accepts on click', async () => {
    const { el } = await ghost((e) => {
      e.ghostTapToAccept = true;
    });
    el.shadowRoot!.querySelector<HTMLElement>('[part=ghost]')!.click();
    await el.updateComplete;
    expect(el.inputValue).toBe('Cairo');
  });
});

describe('A10 type to jump', () => {
  it('F14 select-only jumps and cycles on repeated letters', async () => {
    const el = await create((e) => {
      e.options = ['Berlin', 'Bern', 'Cairo', 'Bonn'].map((name) => ({ name }));
      e.editable = false;
      e.typeaheadTimeout = 10;
      e.valueField = 'name';
    });
    const f = el.shadowRoot!.querySelector<HTMLInputElement>('[part=input]')!;
    expect(f.readOnly).toBe(true);
    const press = (key: string) =>
      f.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
      );
    press('c');
    await el.updateComplete;
    await el.updateComplete;
    expect(
      el.shadowRoot!.querySelector('[data-active]')?.textContent.trim(),
    ).toBe('Cairo');
    await new Promise((r) => setTimeout(r, 40));
    press('b');
    press('b');
    await el.updateComplete;
    expect(
      el.shadowRoot!.querySelector('[data-active]')?.textContent.trim(),
    ).toBe('Berlin');
  });
});

describe('A11 a11y state', () => {
  it('F25 reports the ARIA wiring and failing rules', async () => {
    const el = await create((e) => {
      e.options = [{ name: 'A', id: 'a' }];
      e.label = 'City';
    });
    const ok = el.getA11yState();
    expect(ok.role).toBe('combobox');
    expect(ok.name).toBe('City');
    expect(ok.issues).toEqual([]);
    el.label = '';
    await el.updateComplete;
    expect(el.getA11yState().issues.map((i) => i.rule)).toContain('name');
  });
});

describe('A12 presentation and anchoring', () => {
  it('F20 auto mode shows a sheet on narrow viewports and fires presentation-change', async () => {
    let seen = '';
    const el = await create((e) => {
      e.options = [{ name: 'A', id: 'a' }];
      e.presentationMode = 'auto';
      e.mobileBreakpoint = 100000;
      e.addEventListener('war-presentation-change', (ev) => {
        seen = (ev as CustomEvent<{ presentation: string }>).detail
          .presentation;
      });
    });
    el.reposition();
    expect(el.getAttribute('data-presentation')).toBe('sheet');
    expect(seen).toBe('sheet');
  });
  it('F22 fixed strategy positions the list against the viewport', async () => {
    const el = await create((e) => {
      e.options = [{ name: 'A', id: 'a' }];
      e.positionStrategy = 'fixed';
    });
    el.reposition();
    const list = el.shadowRoot!.querySelector<HTMLElement>('[part=listbox]')!;
    expect(list.style.position).toBe('fixed');
  });
  it('F23 anchorElement accepts a custom element', async () => {
    const target = document.createElement('div');
    document.body.append(target);
    let rect = 0;
    target.getBoundingClientRect = () => {
      rect++;
      return new DOMRect(0, 0, 10, 10);
    };
    const el = await create((e) => {
      e.options = [{ name: 'A', id: 'a' }];
      e.anchorElement = target;
    });
    el.reposition();
    expect(rect).toBeGreaterThan(0);
  });
  it('F19 keyboardAware sets the keyboard inset property', async () => {
    const listeners: (() => void)[] = [];
    Object.defineProperty(window, 'visualViewport', {
      configurable: true,
      value: {
        height: 300,
        offsetTop: 0,
        addEventListener: (_: string, l: () => void) => listeners.push(l),
        removeEventListener: () => undefined,
      },
    });
    const el = await create((e) => {
      e.options = [{ name: 'A', id: 'a' }];
      e.keyboardAware = true;
    });
    await el.updateComplete;
    expect(el.style.getPropertyValue('--war-keyboard-inset')).toBe(
      `${window.innerHeight - 300}px`,
    );
    Reflect.deleteProperty(window, 'visualViewport');
  });
});
