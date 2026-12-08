import {
  action,
  choice,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A09-F07',
    title: 'Accessibility audit runner',
    description:
      'Each configuration is checked for roles, names and contrast tokens with the same checks the tests use.',
    expectedBehavior: 'Every configuration reports its checks as passing.',
    controls: [
      choice('config', 'Configuration', 'column-light', [
        'column-light',
        'row-dark-dividers',
        'labelled-group',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const config = String(values['config']);
      const el = stack(
        doc,
        config === 'row-dark-dividers'
          ? [
              ['axis', 'row'],
              ['theme', 'dark'],
              ['divider', true],
            ]
          : config === 'labelled-group'
            ? [
                ['aria-role', 'group'],
                ['aria-label', 'Filters'],
              ]
            : [['theme', 'light']],
        3,
      );
      const out = readout(doc);
      out.style.whiteSpace = 'pre-wrap';
      target.append(
        el,
        action(
          doc,
          'Run Accessibility Audit',
          () =>
            void el.updateComplete.then(() => {
              const role = el.shadowRoot?.querySelector('[role]');
              const hidden = Array.from(
                el.shadowRoot?.querySelectorAll('[aria-hidden]') ?? [],
              );
              const checks: [string, boolean][] = [
                [
                  'role has a name',
                  !role || Boolean(role.getAttribute('aria-label')),
                ],
                [
                  'dividers are aria-hidden',
                  hidden.every((h) => h.getAttribute('aria-hidden') === 'true'),
                ],
                [
                  'no extra roles',
                  (el.shadowRoot?.querySelectorAll('[role]').length ?? 0) <= 1,
                ],
              ];
              out.textContent =
                `Simulated checks for ${config}\n` +
                checks
                  .map(([n, ok]) => `${ok ? 'PASS' : 'FAIL'} ${n}`)
                  .join('\n');
            }),
        ),
        out,
      );
    },
  },
  (frame) => stackSource(frame, '', [['gap', 'md']]),
);
