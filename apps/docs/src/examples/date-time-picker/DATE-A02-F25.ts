import { check, pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A02-F25',
  title: 'Per-mode keyboard model and ARIA reference',
  description:
    'A focus inspector shows the role, label and keys of whatever element has focus in the picker.',
  expectedBehavior:
    'Moving focus through the panel updates the inspector with the element role, accessible name and the keys it supports. Arrow keys move the focused cell, PageUp/PageDown change month or year, Home/End jump to the week edges, Enter or Space select, Escape closes the popup. With keyboardPattern="apg", Ctrl+ArrowUp goes up one view.',
  controls: [
    select('mode', 'mode', 'date', [
      'date',
      'time',
      'datetime',
      'month',
      'quarter',
      'year',
      'week',
    ]),
    select('variant', 'variant', 'desktop', ['desktop', 'mobile']),
    select('display', 'display', 'inline', ['inline', 'popup']),
    check('apg', 'keyboardPattern="apg"', false),
  ],
  api: [
    {
      kind: 'Property',
      name: 'ariaLabels',
      type: 'Partial<Record<\u2026>>',
      description: 'Overrides for button names.',
    },
    {
      kind: 'Property',
      name: 'mode',
      type: 'PickerMode',
      description: 'Changes which grid roles are present.',
    },
    {
      kind: 'Property',
      name: 'keyboardPattern',
      type: "'apg'",
      description: 'Adds Ctrl+ArrowUp for the coarser view.',
    },
  ],
  attributes: [
    ['display', 'inline'],
    ['mode', 'date'],
  ],
  props: (v) => ({
    mode: v.mode,
    valueType: 'date',
    variant: v.variant,
    display: v.display,
    keyboardPattern: v.apg ? 'apg' : undefined,
    defaultValue: new Date('2024-05-17T14:30:00Z'),
  }),
  setup(h, v) {
    const out = h.doc.createElement('pre');
    out.setAttribute('aria-live', 'polite');
    out.textContent = 'Focus an element in the picker.';
    h.toolbar.append(out);
    const keys: Record<string, string> = {
      combobox:
        'Type the value; Enter commits, Escape reverts or closes, Alt+ArrowDown opens the popup',
      gridcell:
        'Arrow keys move, PageUp/PageDown change month or year, Home/End week edges, Enter/Space select',
      option: 'Click or Enter selects; Tab moves between columns',
      textbox:
        'Type the value; Enter commits, Escape reverts, Alt+ArrowDown opens',
      button: 'Enter or Space activates',
      tab: 'Enter or Space selects the tab',
    };
    h.el.addEventListener('focusin', (event) => {
      const node = event.composedPath()[0] as HTMLElement | undefined;
      if (!node?.getAttribute) return;
      const role =
        node.getAttribute('role') ??
        (node.tagName === 'INPUT' ? 'textbox' : node.tagName.toLowerCase());
      out.textContent =
        'role: ' +
        role +
        '\nname: ' +
        (node.getAttribute('aria-label') ?? node.textContent.trim()) +
        '\nkeys: ' +
        (keys[role] ?? 'Tab moves on');
    });
  },
});
