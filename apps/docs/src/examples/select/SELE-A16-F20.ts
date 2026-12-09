import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A16-F20',
  'State precedence and combinations',
  'Combine disabled, read-only, loading and status; the readout shows what the element reports.',
  {
    attributes: [
      ['label', 'Herb'],
      ['hint', 'Helper text'],
    ],
    options: plain,
    props: { value: 'Mint' },
    state: (el) =>
      [
        `disabled=${String(el.disabled)}`,
        `readonly=${String(el.readonly)}`,
        `loading=${String(el.loading)}`,
        `status=${String(el.status)}`,
        `invalid=${String(el.invalid)}`,
        `trigger aria-disabled=${el.shadowRoot?.querySelector('[part=trigger]')?.getAttribute('aria-disabled')}`,
      ].join(' | '),
    actions: {
      'Toggle disabled': (el) => (el.disabled = !el.disabled),
      'Toggle read-only': (el) => (el.readonly = !el.readonly),
      'Toggle loading': (el) => (el.loading = !el.loading),
      'Status: warning': (el) => (el.status = 'warning'),
      'Status: success': (el) => (el.status = 'success'),
      'Status: error': (el) => {
        el.status = 'default';
        el.invalid = true;
        el.error = 'Pick another herb';
      },
      'Status: none': (el) => {
        el.status = 'default';
        el.invalid = false;
        el.error = '';
      },
    },
  },
);
