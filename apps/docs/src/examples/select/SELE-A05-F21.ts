import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A05-F21',
  'Result count announcements',
  'The live region text is mirrored below.',
  {
    attributes: [['searchable', true]],
    options: cities,
    setup: (e, target) => {
      const out = target.ownerDocument.createElement('output');
      e.addEventListener('war-search', () =>
        setTimeout(() => {
          out.textContent = `announced: ${e.shadowRoot?.querySelector('[role=status]')?.textContent ?? ''}`;
        }),
      );
      target.append(out);
    },
  },
);
