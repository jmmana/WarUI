import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A08-F10',
  'Portals and micro-frontends',
  'registerAs defines the element under a second prefix on the same page.',
  {
    setup: async ({ stage, el }) => {
      const { WarDropdownButton } = await import('@warlockcode/warui');
      const prefix = `acme${Math.random().toString(36).slice(2, 6)}`;
      const tag = WarDropdownButton.registerAs(prefix);
      const other = el(tag, '', { label: tag });
      (other as import('@warlockcode/warui').WarDropdownButton).items = [
        { id: 'a', label: 'Own copy' },
      ];
      stage.append(other);
    },
    code: "const { WarDropdownButton } = await import('@warlockcode/warui');\nconst prefix = `acme${Math.random().toString(36).slice(2, 6)}`;\nconst tag = WarDropdownButton.registerAs(prefix);\nconst other = el(tag, '', { label: tag });\n(other as import('@warlockcode/warui').WarDropdownButton).items = [{ id: 'a', label: 'Own copy' }];\nstage.append(other);",
  },
);
