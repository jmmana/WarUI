import { describe, expect, it } from 'vitest';
import {
  selectConfigAttributes,
  selectConvertConfig,
  selectCountRequests,
  selectDecodeState,
  selectDeprecations,
  selectEncodeState,
  selectEventLog,
  selectFromNative,
  selectGenerateSource,
  selectInspectState,
  selectMissingName,
  selectParseJsdoc,
  selectPlaygroundProject,
  selectPropsAt,
  selectRunChecklist,
  selectSnippetVariants,
  selectValidateOptions,
  selectValidateProps,
  selectValueNotFound,
  selectVerifyExample,
  selectWrapperTabs,
} from './select-docs.js';

describe('WarSelect docs tooling', () => {
  it('keeps source in sync with controls and builds variants', () => {
    const attrs = selectConfigAttributes(
      [
        { name: 'multiple', type: 'boolean', default: false },
        { name: 'label', type: 'string', default: '' },
      ],
      { multiple: true },
    );
    expect(attrs).toEqual([['multiple', true]]);
    const src = selectGenerateSource(
      { multiple: true, label: 'City', disabled: false },
      ['A'],
    );
    expect(src).toBe(
      '<war-select multiple label="City">\n  <war-option value="A">A</war-option>\n</war-select>',
    );
    const v = selectSnippetVariants(src, 'City picker');
    expect(v.withImports.startsWith("import '@warlockcode/warui'")).toBe(true);
    expect(v.component).toContain('export function Citypicker()');
  });

  it('derives the API row from JSDoc', () => {
    const row = selectParseJsdoc(
      'multiple',
      'boolean',
      '/**\n * Allows several values.\n * @default false\n * @since 1.2.0\n * @example <war-select multiple>\n */',
    );
    expect(row).toEqual({
      name: 'multiple',
      type: 'boolean',
      default: 'false',
      description: 'Allows several values.',
      since: '1.2.0',
      example: '<war-select multiple>',
    });
  });

  it('runs checklists, logs events and reports dev warnings', () => {
    expect(
      selectRunChecklist([
        { statement: 'a', check: () => true },
        { statement: 'b', check: () => false },
      ]).map((r) => r.pass),
    ).toEqual([true, false]);
    const el = document.createElement('div');
    let t = 0;
    const log = selectEventLog(el, ['change'], () => (t += 5));
    el.dispatchEvent(new CustomEvent('change', { detail: 1 }));
    expect(log).toEqual([{ time: 5, name: 'change', detail: 1 }]);
    expect(
      selectValidateOptions([
        { value: 'a', label: 'A' },
        { value: 'a', label: '' },
        { value: () => 1, label: 'F' },
      ]),
    ).toEqual([
      'Option 1 has no label',
      'Option 1 duplicates option 0',
      'Option 2 value is not serialisable',
    ]);
    expect(selectValueNotFound('5', [{ value: 5 }])).toContain('another type');
    expect(selectValueNotFound(5, [{ value: 5 }])).toBeUndefined();
    expect(selectMissingName({})).toContain('Missing accessible name');
    expect(selectMissingName({ ariaLabel: 'x' })).toBeUndefined();
    const warn = selectDeprecations({
      size: {
        use: 'density',
        removeIn: '2.0',
        codemod: 'npx war-codemod size',
      },
    });
    expect(warn('size')).toContain('density');
    expect(warn('size')).toBeUndefined();
  });

  it('migrates from native selects and other libraries', () => {
    document.body.innerHTML =
      '<select name="c" multiple><optgroup label="EU"><option value="fr" selected>France</option></optgroup><option value="x" disabled>X</option></select>';
    const n = selectFromNative(
      document.querySelector('select') as HTMLSelectElement,
    );
    expect(n).toMatchObject({ name: 'c', multiple: true });
    expect(n.options[0]).toMatchObject({
      value: 'fr',
      group: 'EU',
      selected: true,
    });
    expect(n.options[1]?.disabled).toBe(true);
    expect(
      selectConvertConfig('react-select', {
        isMulti: true,
        menuPortalTarget: 1,
      }),
    ).toEqual({
      props: { multiple: true },
      warnings: ['No equivalent for "menuPortalTarget"'],
    });
  });

  it('round-trips permalinks and builds playground and tabs', () => {
    const state = { multiple: true, label: 'Ciudad ñ' };
    expect(selectDecodeState(selectEncodeState(state))).toEqual(state);
    expect(selectDecodeState('#s=%%%')).toEqual({});
    expect(
      selectPlaygroundProject('<war-select></war-select>', '1.0.0')
        .dependencies,
    ).toEqual({ '@warlockcode/warui': '1.0.0' });
    expect(
      selectWrapperTabs('max-height', 'change').map(
        (t) => `${t.prop}|${t.event}`,
      ),
    ).toEqual([
      'max-height|@change',
      'maxHeight|onChange',
      'max-height|@change',
      '[max-height]|(change)',
    ]);
    expect(
      selectInspectState(
        { isOpen: true, highlightedIndex: 2, inputValue: 'a' },
        10,
        3,
        'input',
      ).filtered,
    ).toBe('3/10');
  });

  it('validates props, proves no network and versions props', async () => {
    const schema = {
      max: {
        type: 'number' as const,
        min: 1,
        max: 5,
        conflictsWith: ['unlimited'],
      },
      unlimited: { type: 'boolean' as const },
    };
    expect(
      selectValidateProps(schema, { max: 9, unlimited: true, foo: 1 }),
    ).toEqual([
      '"max" out of range 1..5',
      '"max" conflicts with "unlimited"',
      'Unknown prop "foo"',
    ]);
    expect(
      await selectCountRequests(() => {
        selectGenerateSource({}, []);
      }),
    ).toBe(0);
    const scope = {
      fetch: (() => Promise.resolve(new Response())) as typeof fetch,
    };
    expect(
      await selectCountRequests(async () => {
        await scope.fetch('/x');
      }, scope),
    ).toBe(1);
    const log = [
      { prop: 'a', added: '1.0.0', deprecated: '1.5.0', removed: '2.0.0' },
      { prop: 'b', added: '1.2.0' },
    ];
    expect(selectPropsAt(log, '1.1.0')).toEqual([
      { prop: 'a', deprecated: false },
    ]);
    expect(selectPropsAt(log, '1.6.0')).toEqual([
      { prop: 'a', deprecated: true },
      { prop: 'b', deprecated: false },
    ]);
    expect(selectPropsAt(log, '2.0.0').map((p) => p.prop)).toEqual(['b']);
    expect(selectVerifyExample(() => '<x>', [() => true]).verified).toBe(true);
    expect(
      selectVerifyExample(() => {
        throw new Error('bad');
      }, []).error,
    ).toBe('bad');
  });
});
