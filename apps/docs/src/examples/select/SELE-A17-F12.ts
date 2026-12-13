import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A17-F12',
  'Inline Style Overrides per Sub-Element',
  'partStyles sets declarations per part through the CSSOM, which stays CSP-safe.',
  {
    attributes: [['label', 'Status']],
    options: ['Open', 'Closed', 'Blocked'],
    props: { partStyles: { trigger: { 'border-radius': '12px' } } },
    actions: {
      'round more': (el) =>
        (el.partStyles = { trigger: { 'border-radius': '24px' } }),
      'per option': (el) =>
        (el.partStyles = {
          option: (part) => ({
            'font-weight': part.textContent?.includes('Blocked')
              ? '700'
              : '400',
          }),
        }),
    },
    state: (el) =>
      `styles: ${Object.keys((el.partStyles as object) ?? {}).join(', ')}`,
  },
);
