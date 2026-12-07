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
    featureId: 'STAC-A09-F06',
    title: 'Test driver',
    description:
      'A small driver reads direction, gap and item count and moves focus; the runner lists each assertion.',
    expectedBehavior: 'Every assertion in the list passes.',
    controls: [choice('gap', 'gap', 'md', ['sm', 'md', 'lg'])],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = stack(doc, [['axis', 'row']], 0);
      apply(el, values, ['gap']);
      for (const label of ['A', 'B', 'C'])
        el.append(action(doc, label, () => {}));
      const driver = {
        axis: () => el.getAttribute('axis'),
        gap: () => el.getAttribute('gap'),
        count: () => el.getItemCount(),
        focusFirst: () => {
          (el.querySelector('button') as HTMLElement).focus();
          return doc.activeElement?.textContent;
        },
        focusLast: () => {
          (
            Array.from(el.querySelectorAll('button')).at(-1) as HTMLElement
          ).focus();
          return doc.activeElement?.textContent;
        },
      };
      const out = readout(doc);
      out.style.whiteSpace = 'pre-wrap';
      target.append(
        el,
        action(doc, 'Run Simulated Driver Test Suite', () => {
          const checks: [string, boolean][] = [
            ['axis is row', driver.axis() === 'row'],
            [
              `gap is ${String(values['gap'])}`,
              driver.gap() === String(values['gap']),
            ],
            ['3 items', driver.count() === 3],
            ['focusFirst -> A', driver.focusFirst() === 'A'],
            ['focusLast -> C', driver.focusLast() === 'C'],
          ];
          out.textContent = checks
            .map(([name, ok]) => `${ok ? 'PASS' : 'FAIL'} ${name}`)
            .join('\n');
        }),
        out,
      );
    },
  },
  (frame) => stackSource(frame, '', [['gap', 'md']]),
);
