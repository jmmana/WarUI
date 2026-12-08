import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A08-F11',
  'Lazy loading and bundlers',
  'Import only this component when it is needed.',
  {
    setup: async ({ log }) => {
      const module = await import('@warlockcode/warui');
      log(`Loaded: ${typeof module.WarPasswordInput}`);
    },
    sources: {
      html: "await import('@warlockcode/warui/components/password-input/war-password-input.js');",
    },
  },
);
