import {
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  readout,
  row,
} from '../../lib/icon-button-example.js';

type Action = HTMLElement & { action?: () => unknown };

export default iconButtonExample(
  {
    featureId: 'ICON-A03-F05',
    title: 'Async action handling',
    description:
      'Set the action property; a returned promise marks the button busy, ignores extra clicks and reports success or error.',
    expectedBehavior:
      'Click once: it is busy for a second; extra clicks are ignored.',
    controls: [choice('outcome', 'Outcome', 'success', ['success', 'error'])],
    render(target, v) {
      const doc = target.ownerDocument;
      void v;
      const log = readout(doc, 'Ready');
      const btn = iconButton(doc, 'Save', [['icon', 'heart']]) as Action;
      btn.action = () =>
        new Promise((resolve, reject) =>
          setTimeout(
            () =>
              v.outcome === 'error'
                ? reject(new Error('Failed'))
                : resolve(undefined),
            1000,
          ),
        );
      btn.addEventListener('war-icon-button-feedback', (e) => {
        log.textContent = `Result: ${(e as CustomEvent<{ kind: string }>).detail.kind}`;
      });
      target.append(row(doc, btn), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Save'],
      ['icon', 'heart'],
    ]),
);
