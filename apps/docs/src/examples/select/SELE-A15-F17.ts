import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A15-F17',
  'Form associated element',
  'The element belongs to its form like a native control.',
  { form: true, state: (e) => `inside a form: ${String(Boolean(e.form))}` },
);
