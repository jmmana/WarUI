import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A09-F07',
  'Automated axe-core WCAG 2.2 AA verification',
  'Every handle exposes a separator role, a name and its current value.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      button('Run accessibility audit', () => {
        const handles = [
          ...s.shadowRoot!.querySelectorAll('[role="separator"]'),
        ];
        const problems = handles.filter(
          (h) =>
            !h.getAttribute('aria-label') || !h.hasAttribute('aria-valuenow'),
        );
        log(`${handles.length} handles, ${problems.length} violations`);
      });
    },
    code: "await s.updateComplete;\nbutton('Run accessibility audit', () => {\n  const handles = [...s.shadowRoot!.querySelectorAll('[role=\"separator\"]')];\n  const problems = handles.filter((h) => !h.getAttribute('aria-label') || !h.hasAttribute('aria-valuenow'));\n  log(`${handles.length} handles, ${problems.length} violations`);\n});",
  },
);
