import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A17-F26',
  'Built-in Contrast Checker for Custom Themes',
  'auditSelectContrast checks each state pair against WCAG thresholds, offline.',
  {
    attributes: [['label', 'Audited']],
    options: ['One', 'Two'],
    state: () => 'run auditBuiltInSchemes() in the console for the report',
  },
);
