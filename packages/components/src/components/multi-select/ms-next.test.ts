import { afterEach, describe, expect, it } from 'vitest';
import { WarMultiSelect } from './war-multi-select.js';

async function make(
  setup: (el: WarMultiSelect) => void,
): Promise<WarMultiSelect> {
  const el = new WarMultiSelect();
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

afterEach(() => {
  document.body.replaceChildren();
});

const rows = [
  { value: 'de', label: 'Germany', g: 'Europe' },
  { value: 'fr', label: 'France', g: 'Europe' },
  { value: 'jp', label: 'Japan', g: 'Asia' },
];

describe('MULT-A06-F03 group header template', () => {
  it('replaces the header label and sets the class', async () => {
    const el = await make((e) => {
      e.valueField = 'value';
      e.textField = 'label';
      e.groupBy = 'g';
      e.options = rows;
      e.value = ['de'];
      e.groupHeaderTemplate = (c) => `${c.label}:${c.selected}/${c.total}`;
      e.groupHeaderClass = (k) => `h-${k}`;
    });
    el.show();
    await el.updateComplete;
    const heads = [
      ...(el.shadowRoot?.querySelectorAll('[part=group-label]') ?? []),
    ];
    expect(heads.map((h) => h.textContent?.trim())).toEqual([
      'Europe:1/2',
      'Asia:0/1',
    ]);
    expect(heads[0]?.classList.contains('h-Europe')).toBe(true);
  });
});

describe('MULT-A06-F16 nested groups', () => {
  it('indents levels and cuts at maxDepth', async () => {
    const el = await make((e) => {
      e.treeData = [
        {
          id: 'a',
          children: [
            { id: 'b', children: [{ id: 'c', children: [{ id: 'd' }] }] },
          ],
        },
      ];
      e.indentSize = 10;
      e.maxDepth = 2;
    });
    const rows = el.treeRows();
    expect(rows.map((r) => [r.id, r.indent])).toEqual([
      ['a', 0],
      ['b', 10],
      ['c', 20],
    ]);
    expect(rows[2]?.truncated).toBe(true);
    expect(rows[0]?.hasChildren).toBe(true);
  });
});

describe('MULT-A06-F20 lazy children', () => {
  it('loads once, reports failure and retries', async () => {
    let calls = 0;
    const el = await make((e) => {
      e.treeData = [{ id: 'eu' }];
      e.loadChildren = () => {
        calls += 1;
        if (calls === 1) return Promise.reject(new Error('x'));
        return Promise.resolve([{ id: 'de' }]);
      };
    });
    const events: string[] = [];
    el.addEventListener('war-node-loading', (ev) =>
      events.push(String((ev as CustomEvent<{ loading: boolean }>).detail.loading)),
    );
    el.addEventListener('war-load-error', () => events.push('error'));
    expect(await el.expandNode('eu')).toBe(false);
    expect(el.failedNodes.has('eu')).toBe(true);
    expect(await el.retryLoadChildren('eu')).toBe(true);
    expect(el.failedNodes.has('eu')).toBe(false);
    expect(el.treeRows().map((r) => r.id)).toEqual(['eu', 'de']);
    expect(await el.expandNode('eu')).toBe(false);
    expect(calls).toBe(2);
    expect(events).toEqual(['true', 'error', 'false', 'true', 'false']);
  });
});

describe('MULT-A06-F21 cascading columns', () => {
  it('adds a column per open level', async () => {
    const el = await make((e) => {
      e.panelLayout = 'columns';
      e.treeData = [
        { id: 'eu', children: [{ id: 'de', children: [{ id: 'by' }] }] },
        { id: 'as' },
      ];
    });
    expect(el.getAttribute('panel-layout')).toBe('columns');
    expect(el.columns()).toHaveLength(1);
    expect(el.columns(['eu']).map((c) => c.map((n) => n.id))).toEqual([
      ['eu', 'as'],
      ['de'],
    ]);
    expect(el.columns(['eu', 'de'])).toHaveLength(3);
    expect(el.columns(['as'])).toHaveLength(1);
    expect(el.expandTrigger).toBe('click');
  });
});

describe('MULT-A06-F22 group jump keys', () => {
  it('jumps between groups with the configured keys', async () => {
    const el = await make((e) => {
      e.valueField = 'value';
      e.textField = 'label';
      e.groupBy = 'g';
      e.options = rows;
      e.groupJumpKeys = ['PageUp', 'PageDown'];
    });
    el.show();
    await el.updateComplete;
    const input = el.shadowRoot?.querySelector('[part=input]');
    const press = async (key: string) => {
      input?.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
      );
      await el.updateComplete;
      const id = input?.getAttribute('aria-activedescendant');
      return id ? el.shadowRoot?.getElementById(id)?.textContent?.trim() : null;
    };
    expect(await press('PageDown')).toContain('Germany');
    expect(await press('PageDown')).toContain('Japan');
    expect(await press('PageUp')).toContain('Germany');
    expect(el.jumpGroup(-1)).toBe(false);
  });
});

describe('MULT-A06-F24 grouped long lists', () => {
  it('computes group offsets and scrolls to a group', async () => {
    const el = await make((e) => {
      e.valueField = 'value';
      e.textField = 'label';
      e.groupBy = 'g';
      e.itemHeight = 10;
      e.groupHeaderHeight = 4;
      e.options = [
        { value: 1, label: 'A1', g: 'a' },
        { value: 2, label: 'A2', g: 'a' },
        { value: 3, label: 'B1', g: 'b' },
      ];
    });
    el.show();
    await el.updateComplete;
    expect([...el.groupOffsets()]).toEqual([
      ['a', 0],
      ['b', 24],
    ]);
    expect(el.scrollToGroup('b')).toBe(true);
    expect(el.scrollToGroup('zzz')).toBe(false);
  });
});

describe('MULT-A15-F15 cross-field validation', () => {
  it('re-runs validators when siblings or validateDeps change', async () => {
    const el = await make((e) => {
      e.options = ['a', 'b'];
      e.value = ['a', 'b'];
      e.siblings = { max: 2 };
      e.validators = [
        (values, ctx) =>
          values.length > Number(ctx.siblings['max'])
            ? { key: 'cap', message: 'too many' }
            : null,
      ];
    });
    expect(el.errors).toHaveLength(0);
    el.siblings = { max: 1 };
    el.validateDeps = [1];
    await el.updateComplete;
    expect(el.errors.map((x) => x.key)).toEqual(['cap']);
    expect(el.hasAttribute('data-invalid')).toBe(true);
    el.siblings = { max: 5 };
    el.revalidate();
    expect(el.hasAttribute('data-invalid')).toBe(false);
  });
});
