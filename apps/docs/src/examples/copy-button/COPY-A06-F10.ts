import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
  textControl,
  toggle,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A06-F10',
    title: 'Custom templates and slots',
    description:
      'Named slots (header, tooltip, empty, start, end, success, error) let teams replace labels, tooltips, headers and empty states with custom markup while defaults remain when empty.',
    expectedBehavior:
      'Edit slot texts or toggle Empty source: custom header, tooltip and empty slot markup replace defaults without changing button behaviour.',
    controls: [
      textControl('header', 'Header slot', 'API Secret'),
      textControl('tooltip', 'Tooltip slot', 'Copies key to clipboard'),
      textControl('empty', 'Empty slot', 'Nothing available to copy'),
      toggle('isEmpty', 'Empty source', false),
    ],
    api: [
      {
        kind: 'slot',
        name: 'tooltip',
        description: 'Replaces default tooltip text while keeping keyboard/hover behaviour.',
      },
      {
        kind: 'slot',
        name: 'empty',
        description: 'Replaces default empty-state reason while keeping disable-when-empty semantics.',
      },
      {
        kind: 'slot',
        name: 'header',
        description: 'Optional header markup rendered above the button.',
      },
    ],
    render(target, state) {
      const doc = target.ownerDocument;
      const el = copyButton(target, 'Copy token', [
        ['value', state.isEmpty ? '' : 'tok_live_98765'],
        ['disable-when-empty', true],
        ['show-reason', true],
      ]);
      const hdrText = String(state.header).trim();
      if (hdrText) {
        const hdr = doc.createElement('span');
        hdr.slot = 'header';
        hdr.textContent = hdrText;
        el.append(hdr);
      }
      const tipText = String(state.tooltip).trim();
      if (tipText) {
        const tip = doc.createElement('span');
        tip.slot = 'tooltip';
        tip.textContent = tipText;
        el.append(tip);
      }
      const emptyText = String(state.empty).trim();
      if (emptyText) {
        const emp = doc.createElement('span');
        emp.slot = 'empty';
        emp.textContent = emptyText;
        el.append(emp);
      }
    },
  },
  (frame) =>
    copyButtonSource(
      frame,
      '<span slot="header">API Secret</span><span slot="tooltip">Copies key</span><span slot="empty">Nothing to copy</span>Copy token',
      [
        ['value', 'tok_live_98765'],
        ['disable-when-empty', true],
      ],
    ),
);
