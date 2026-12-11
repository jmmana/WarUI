import {
  applyPreset,
  cellState,
  checkConstraints,
  coordinateRanges,
  createDraftModel,
  createIdGenerator,
  createInspector,
  createIntlAdapter,
  createPopoverState,
  createRangeContext,
  createRangeMachine,
  createTestHarness,
  inputProps,
  mergeHandlers,
  mergeIntoChild,
  monthModel,
  resolveSlots,
  restoreRangeState,
  rovingTarget,
  serializeRangeState,
  toExternalStore,
  visibleMonths,
} from '@warlockcode/warui';
import { toolDemos } from './daterange-tool-demo.js';

const clicked = () => {
  const m = createRangeMachine();
  m.click('2024-03-18');
  m.click('2024-03-12');
  return m.getState();
};

export const rows21 = {
  'DATE-A22-F01': [
    'Framework-agnostic range state machine',
    'Two clicks produce an ordered range.',
    clicked,
  ],
  'DATE-A22-F02': [
    'Hooks and composables',
    'An external-store view of the machine, as adapters consume it.',
    () => {
      const m = createRangeMachine();
      const s = toExternalStore(m);
      let n = 0;
      s.subscribe(() => n++);
      m.click('2024-03-01');
      return { snapshot: s.getSnapshot(), notified: n };
    },
  ],
  'DATE-A22-F03': [
    'Root sub-part and shared context',
    'Sub-parts share deterministic ids.',
    () => createRangeContext().ids,
  ],
  'DATE-A22-F04': [
    'Input sub-part',
    'Start and end inputs get ids, labels and values.',
    () => {
      const c = createRangeContext({
        defaultValue: { start: '2024-03-01', end: '2024-03-05' },
      });
      return [inputProps(c, 'start'), inputProps(c, 'end')];
    },
  ],
  'DATE-A22-F05': [
    'Trigger and popover state',
    'The trigger exposes aria-expanded.',
    () => {
      const p = createPopoverState(createRangeContext());
      const before = p.triggerProps();
      p.toggle();
      return [before, p.triggerProps()];
    },
  ],
  'DATE-A22-F06': [
    'Multi-month calendar',
    'Three consecutive visible months.',
    () => visibleMonths('2024-03-01', 3),
  ],
  'DATE-A22-F07': [
    'Roving focus grid',
    'Arrow keys move the focus target.',
    () =>
      ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'PageDown'].map((k) =>
        rovingTarget('2024-03-15', k),
      ),
  ],
  'DATE-A22-F08': [
    'Cell range-state attributes',
    'Cells expose selected, start, end and in-range.',
    () =>
      ['2024-03-11', '2024-03-12', '2024-03-14'].map((d) =>
        cellState(d, { value: { start: '2024-03-11', end: '2024-03-14' } }),
      ),
  ],
  'DATE-A22-F09': [
    'Presets sub-part',
    'A preset id resolves to a range.',
    () =>
      applyPreset(
        { week: () => ({ start: '2024-03-11', end: '2024-03-17' }) },
        'week',
      ),
  ],
  'DATE-A22-F10': [
    'Footer apply and cancel',
    'Cancel restores the committed value.',
    () => {
      const d = createDraftModel({ start: '2024-03-01', end: '2024-03-02' });
      d.setDraft({ start: '2024-04-01', end: '2024-04-02' });
      const dirty = d.dirty;
      d.cancel();
      return { dirty, after: d.committed };
    },
  ],
  'DATE-A22-F11': [
    'Controlled and uncontrolled value',
    'A controlled value wins over internal state.',
    () => {
      const seen: unknown[] = [];
      const m = createRangeMachine({
        value: { start: '2024-03-01', end: '2024-03-02' },
        onValueChange: (v) => seen.push(v),
      });
      m.click('2024-03-09');
      m.click('2024-03-10');
      return { value: m.getState().value, proposed: seen };
    },
  ],
  'DATE-A22-F12': [
    'Prop getters with handler merging',
    'The user handler runs first and can prevent ours.',
    () => {
      const log: string[] = [];
      mergeHandlers<{ defaultPrevented?: boolean }>(
        () => log.push('user'),
        () => log.push('own'),
      )({});
      mergeHandlers<{ defaultPrevented?: boolean }>(
        () => log.push('user'),
        () => log.push('own'),
      )({ defaultPrevented: true });
      return log;
    },
  ],
  'DATE-A22-F13': [
    'Named slots',
    'Override one slot, keep the rest.',
    () =>
      resolveSlots(
        { header: 'Default header', footer: 'Default footer' },
        { footer: 'Mine' },
      ),
  ],
  'DATE-A22-F14': [
    'asChild composition',
    'Our props merge into the consumer element.',
    () =>
      mergeIntoChild(
        { class: 'trigger', role: 'button' },
        { tag: 'a', props: { class: 'link', href: '#' } },
      ),
  ],
  'DATE-A22-F15': [
    'Unstyled mode state hooks',
    'State is exposed as data attributes only.',
    () =>
      cellState('2024-03-12', {
        value: { start: '2024-03-11', end: '2024-03-14' },
      }),
  ],
  'DATE-A22-F16': [
    'Constraint guards',
    'Min, max, disabled dates and length limits.',
    () => {
      const rules = {
        min: '2024-03-05',
        max: '2024-03-20',
        disabled: ['2024-03-10'],
        maxLength: 5,
      };
      return [
        checkConstraints({ start: '2024-03-01', end: '2024-03-02' }, rules),
        checkConstraints({ start: '2024-03-08', end: '2024-03-12' }, rules),
        checkConstraints({ start: '2024-03-11', end: '2024-03-18' }, rules),
        checkConstraints({ start: '2024-03-11', end: '2024-03-13' }, rules) ??
          'ok',
      ];
    },
  ],
  'DATE-A22-F17': [
    'Draft versus committed value',
    'Apply commits the draft.',
    () => {
      const d = createDraftModel();
      d.setDraft({ start: '2024-03-01', end: '2024-03-03' });
      d.apply();
      return d.committed;
    },
  ],
  'DATE-A22-F18': [
    'State reducer',
    'A reducer that snaps every selection to 7 days.',
    () => {
      const m = createRangeMachine({
        stateReducer: (_s, c) =>
          c.type === 'click' && c.changes.value.start && c.changes.value.end
            ? {
                ...c.changes,
                value: { start: c.changes.value.start, end: '2024-03-17' },
              }
            : c.changes,
      });
      m.click('2024-03-11');
      m.click('2024-03-13');
      return m.getState().value;
    },
  ],
  'DATE-A22-F19': [
    'Date adapter and locale injection',
    'Same date, three locales.',
    () =>
      ['en-US', 'de-DE', 'ja-JP'].map((l) =>
        createIntlAdapter(l).format('2024-03-15'),
      ),
  ],
  'DATE-A22-F20': [
    'SSR-safe deterministic ids',
    'Two generators produce identical ids.',
    () => {
      const a = createIdGenerator();
      const b = createIdGenerator();
      return [a('x'), a('x'), b('x')];
    },
  ],
  'DATE-A22-F21': [
    'Fully custom markup',
    'A month model any markup can render.',
    () =>
      monthModel('2024-03-01').map((w) =>
        w.map((d) => d?.slice(8) ?? '.').join(' '),
      ),
  ],
  'DATE-A22-F22': [
    'Multiple coordinated ranges',
    'A new range displaces overlapping ones.',
    () =>
      coordinateRanges(
        [
          { start: '2024-03-01', end: '2024-03-05' },
          { start: '2024-03-10', end: '2024-03-12' },
        ],
        { start: '2024-03-04', end: '2024-03-06' },
      ),
  ],
  'DATE-A22-F23': [
    'Local event inspector',
    'Opt-in, in-memory, no telemetry.',
    () => {
      const i = createInspector(2);
      i.record('ignored', 1);
      i.enable();
      ['a', 'b', 'c'].forEach((t, n) => i.record(t, n, n));
      return i.events;
    },
  ],
  'DATE-A22-F24': [
    'Headless test harness',
    'Drive the machine without a DOM.',
    () => createTestHarness().clicks('2024-03-05', '2024-03-01'),
  ],
  'DATE-A22-F25': [
    'Snapshot serialisation and restore',
    'Round-trip and reject garbage.',
    () => {
      const text = serializeRangeState(clicked());
      return {
        text,
        restored: restoreRangeState(text),
        bad: restoreRangeState('{') ?? 'undefined',
      };
    },
  ],
} satisfies Record<string, [string, string, () => unknown]>;

const built = toolDemos(rows21);
export const rangeDemos21 = built.demos;
export const rangeRuns21 = built.runs;
