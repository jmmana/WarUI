import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
  textControl,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A06-F05',
    title: 'Exposed parts',
    description:
      'Exposes every piece of WarCopyButton (base, header, start, copy-icon, icon, error-icon, spinner, label, hint, count, end, tooltip, preview, reason, empty, status, manual) via ::part() so pages can restyle individual pieces without touching internals.',
    expectedBehavior:
      'Choose a part and CSS declaration: only the selected ::part() restyles while behaviour and focus rings stay intact.',
    controls: [
      choice('part', 'Part', 'base', ['base', 'label', 'hint', 'copy-icon']),
      textControl(
        'declaration',
        'CSS declaration',
        'letter-spacing: 0.08em; text-transform: uppercase;',
      ),
    ],
    api: [
      {
        kind: 'csspart',
        name: 'base | label | hint | copy-icon | tooltip | status',
        type: '::part()',
        description: 'Stable documented part names exposed on shadow elements.',
      },
    ],
    render(target, state) {
      const doc = target.ownerDocument;
      const style = doc.createElement('style');
      const partName = String(state.part).replace(/[^a-z-]/g, '');
      const decl = String(state.declaration).replace(/[{}<>]/g, '');
      style.textContent = `.part-demo war-copy-button::part(${partName}) { ${decl} }`;
      const wrap = doc.createElement('div');
      wrap.className = 'part-demo';
      wrap.append(style);
      target.append(wrap);
      copyButton(wrap, 'Copy URL', [
        ['value', 'https://ui.warlockcode.com'],
        ['hint', 'URL'],
      ]);
    },
  },
  (frame) =>
    `${copyButtonSource(frame, 'Copy URL', [
      ['value', 'https://ui.warlockcode.com'],
      ['hint', 'URL'],
    ])}\n/* war-copy-button::part(base) { letter-spacing: 0.08em; } */`,
);
