import { createDiagramInteractionExample } from '../../lib/diagram-events-example.js';

export default createDiagramInteractionExample({
  featureId: 'DIAG-A25-F20',
  title: 'Programmatic theme API and events',
  description: 'The theme property switches themes at runtime and war-theme-change reports it.',
  expectedBehavior: 'Press a button: the theme changes and the readout shows the new and previous theme.',
  controls: [],
  events: ['theme-change'],
  actions: [
    { label: 'Light', run: (el) => { (el as unknown as { theme: string }).theme = 'light'; } },
    { label: 'Dark', run: (el) => { (el as unknown as { theme: string }).theme = 'dark'; } },
  ],
});
