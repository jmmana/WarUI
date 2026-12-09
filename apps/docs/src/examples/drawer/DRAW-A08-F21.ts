import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A08-F21',
  title: 'Dev-mode accessibility diagnostics',
  description:
    'A misconfigured drawer reports each accessibility issue once, with a stable code and a docs link; nothing is sent anywhere.',
  expected:
    'WAR-DRAWER-A11Y-001 (no name) and -002 (no way to dismiss) appear in the log. Press Fix name to clear the first.',
  attributes: [
    ['no-close-button', true],
    ['no-escape-close', true],
  ],
  actions: [
    [
      'Fix name',
      (drawer, log) => {
        drawer.heading = 'Settings';
        log('report: ' + drawer.a11yReport.join(', '));
      },
    ],
  ],
  setup: (drawer, log) =>
    drawer.addEventListener('war-a11y-warning', (event) =>
      log(`a11y ${(event as CustomEvent).detail.code}`),
    ),
});
