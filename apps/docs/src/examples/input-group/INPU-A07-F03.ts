import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A07-F03',
  'Focus management',
  'Focus lands in a predictable place after each action.',
  {
    attributes: [
      ['label', 'Note'],
      ['clearable', true],
    ],
    setup: ({ g, log }) => {
      g.value = 'clear me';
      const where = () =>
        setTimeout(() => {
          const active = g.shadowRoot!.activeElement as HTMLElement | null;
          log(
            `focus: ${active?.dataset.part ?? active?.dataset.action ?? 'outside'}`,
          );
        });
      g.addEventListener('focusin', where);
      g.addEventListener('war-change', where);
    },
    code: "g.value = 'clear me';\nconst where = () => setTimeout(() => { const active = g.shadowRoot!.activeElement as HTMLElement | null; log(`focus: ${active?.dataset.part ?? active?.dataset.action ?? 'outside'}`); });\ng.addEventListener('focusin', where);\ng.addEventListener('war-change', where);",
  },
);
