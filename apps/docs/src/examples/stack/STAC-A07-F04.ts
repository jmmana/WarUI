import {
  action,
  frame as box,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';
import type { WarStack } from '@warlockcode/warui';

const MODES = [
  ['en-US / ltr', 'en-US', 'ltr'],
  ['ar-SA / rtl', 'ar-SA', 'rtl'],
  ['es-ES / ltr', 'es-ES', 'ltr'],
] as const;

export default stackExample(
  {
    featureId: 'STAC-A07-F04',
    title: 'Runtime lang and dir reactivity',
    description:
      'The stack watches lang and dir on itself and its ancestors; the children are never recreated, so typed values and focus stay.',
    expectedBehavior:
      'Focus the input, type something, then switch lang and dir: the stack mirrors and the locale text updates while the value and focus remain.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const host = doc.createElement('div');
      host.setAttribute('lang', 'en-US');
      host.setAttribute('dir', 'ltr');
      const element: WarStack = stack(
        doc,
        [
          ['axis', 'row'],
          ['gap', 'sm'],
          ['announce-count-changes', true],
        ],
        0,
      );
      const input = doc.createElement('input');
      input.setAttribute('aria-label', 'Name');
      input.value = 'Type here';
      const button = doc.createElement('button');
      button.type = 'button';
      button.textContent = 'Save';
      element.append(input, button);
      const status = readout(doc);
      const update = (): void => {
        status.textContent = `${element.resolvedLocale} / ${element.resolvedDirection}: ${element.getCountText()}`;
      };
      const switches = doc.createElement('div');
      for (const [label, lang, dir] of MODES)
        switches.append(
          action(doc, label, () => {
            host.setAttribute('lang', lang);
            host.setAttribute('dir', dir);
            queueMicrotask(update);
          }),
        );
      host.append(element);
      target.append(box(doc, 'inline-size:26rem;padding:0.5rem', switches, host, status));
      update();
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['axis', 'row'],
      ['announce-count-changes', true],
    ]),
);
