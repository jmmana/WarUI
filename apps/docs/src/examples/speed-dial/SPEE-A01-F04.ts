import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A01-F04',
  'Action selection event (war-select) with action metadata',
  'war-select carries the id, label and the action object.',
  {
    setup: ({ d, log }) => {
      d.addEventListener('war-select', (event) => {
        const { id, label, action } = (
          event as CustomEvent<
            import('@warlockcode/warui').WarSpeedDialSelectDetail
          >
        ).detail;
        log(`id=${id} label=${label} icon=${action.icon}`);
      });
    },
    code: "d.addEventListener('war-select', (event) => {\n  const { id, label, action } = (event as CustomEvent<import('@warlockcode/warui').WarSpeedDialSelectDetail>).detail;\n  log(`id=${id} label=${label} icon=${action.icon}`);\n});",
  },
);
