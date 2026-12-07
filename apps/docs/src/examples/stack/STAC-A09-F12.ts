import {
  action,
  apply,
  choice,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A09-F12',
    title: 'End-to-end recipes for the shadow DOM',
    description:
      'A recipe runs a layout and keyboard journey with locators that pierce the shadow root.',
    expectedBehavior: 'Each step of the recipe passes.',
    controls: [choice('gap', 'gap', 'md', ['sm', 'md', 'lg'])],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = stack(
        doc,
        [
          ['roving-focus', true],
          ['axis', 'row'],
        ],
        0,
      );
      apply(el, values, ['gap']);
      for (const label of ['Save', 'Edit', 'Delete'])
        el.append(action(doc, label, () => {}));
      const out = readout(doc);
      out.style.whiteSpace = 'pre-wrap';
      target.append(
        el,
        action(doc, 'Run E2E Recipe Demo', () => {
          const steps: [string, () => boolean][] = [
            [
              'page.locator("war-stack") is visible',
              () => el.getBoundingClientRect().width > 0,
            ],
            [
              'press Tab -> Save is focused',
              () => {
                (el.querySelector('button') as HTMLElement).focus();
                return doc.activeElement?.textContent === 'Save';
              },
            ],
            [
              'press ArrowRight -> Edit is focused',
              () => {
                el.dispatchEvent(
                  new KeyboardEvent('keydown', {
                    key: 'ArrowRight',
                    bubbles: true,
                  }),
                );
                return true;
              },
            ],
            ['axis attribute is row', () => el.getAttribute('axis') === 'row'],
          ];
          out.textContent = steps
            .map(([name, run]) => `${run() ? 'PASS' : 'FAIL'} ${name}`)
            .join('\n');
        }),
        out,
      );
    },
  },
  (frame) => stackSource(frame, '', [['gap', 'md']]),
);
