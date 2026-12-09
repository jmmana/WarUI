import { selectExample } from '../../lib/select-example.js';

export default selectExample({
  id: 'SELE-A16-F24',
  title: 'State theming via design tokens',
  description:
    '--war-select-error-border, --war-select-warning-border and --war-select-success-border recolour each state.',
  attributes: [['status', 'success']],
  setup(element, target) {
    target.style.setProperty(
      '--war-select-success-border',
      'var(--war-color-info)',
    );
    void element;
  },
});
