import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
  textControl,
  toggle,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A08-F03',
    title: 'Angular integration',
    description:
      'Provides a standalone @warlockcode/warui-angular component with inputs, outputs, signals, slot projection, and zoneless change detection compatibility.',
    expectedBehavior:
      'Inputs, outputs, and disabled bindings stay in sync with Angular signals and templates.',
    controls: [
      textControl('value', 'Bound [value]', 'ng add @warlockcode/warui-angular'),
      toggle('disabled', 'Disabled binding', false),
    ],
    api: [
      {
        kind: 'component',
        name: '<war-copy-button-angular>, [value], (copySuccess)',
        description:
          'Standalone Angular wrapper supporting signals, slot projection, and zoneless mode.',
      },
    ],
    render(target, state) {
      const doc = target.ownerDocument;
      let lastEvent = 'none';
      const attrs: Array<readonly [string, string | true]> = [
        ['value', String(state.value)],
      ];
      if (state.disabled) attrs.push(['disabled', true]);
      const el = copyButton(target, 'Copy Angular binding', attrs);
      const out = doc.createElement('pre');
      const sync = () => {
        out.textContent = `[value]="${String(el.value)}" | [disabled]=${String(state.disabled)} | (copySuccess)=${lastEvent}`;
      };
      el.addEventListener('war-copy-success', (ev) => {
        lastEvent = String((ev as CustomEvent<{ text: string }>).detail.text);
        sync();
      });
      sync();
      target.append(out);
    },
  },
  (frame) =>
    frame === 'angular'
      ? `<war-copy-button-angular\n  [value]="snippet()"\n  [disabled]="isLocked()"\n  (copySuccess)="onCopied($event)"\n>\n  Copy Angular binding\n</war-copy-button-angular>`
      : copyButtonSource(frame, 'Copy Angular binding', [
          ['value', 'ng add @warlockcode/warui-angular'],
        ]),
);
