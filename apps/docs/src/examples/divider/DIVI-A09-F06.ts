import {
  button,
  check,
  mountDivider,
  panel,
  reliabilityExample,
} from '../../lib/divider-reliability-example.js';

export default reliabilityExample(
  'DIVI-A09-F06',
  'Lazy loading of features',
  'The export feature loads on first use and shows its state meanwhile. With lazy off it loads on connection. A failed load falls back to plain JSON.',
  'lazy / import()',
  'The loading placeholder is the feature-state attribute and event, which can be announced politely by the host.',
  [check('lazy', 'Lazy', true)],
  (target, { lazy }) => {
    const view = mountDivider(target, { lazy: lazy === true });
    const output = panel(target, 'Feature state');
    const show = () => (output.value = `export feature: ${view.featureState}`);
    view.addEventListener('war-divider-feature-state', show);
    show();
    button(target, 'Export state', () => {
      void view
        .exportState('csv')
        .then(
          (text) =>
            (output.value = `${text}\n(export feature: ${view.featureState})`),
        );
    });
  },
  '<war-divider label="Section" lazy></war-divider>\n<script>await document.querySelector("war-divider").exportState();</script>',
);
