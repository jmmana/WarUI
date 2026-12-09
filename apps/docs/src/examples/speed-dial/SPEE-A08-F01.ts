import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A08-F01',
  'Zero-dependency standard Custom Element (<war-speed-dial>) & custom tag registration',
  'A standard custom element, also registrable under your own prefix.',
  {
    setup: async ({ stage, log, el }) => {
      const { registerWarSpeedDial } = await import('@warlockcode/warui');
      const tag = registerWarSpeedDial(
        `acme${Math.random().toString(36).slice(2, 6)}`,
      );
      const other = el(tag, '', { label: tag, icon: '+', extended: '' });
      stage.append(other);
      log(`registered ${tag}`);
    },
    code: "const { registerWarSpeedDial } = await import('@warlockcode/warui');\nconst tag = registerWarSpeedDial(`acme${Math.random().toString(36).slice(2, 6)}`);\nconst other = el(tag, '', { label: tag, icon: '+', extended: '' });\nstage.append(other);\nlog(`registered ${tag}`);",
  },
);
