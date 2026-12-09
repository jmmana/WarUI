import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A02-F10',
  'Action item id & custom payload passthrough (action.data / action.payload)',
  'war-select exposes event.detail.action, so your own data travels with it.',
  {
    setup: ({ d, log }) => {
      d.actions = [
        {
          id: 'a',
          label: 'Send invoice',
          icon: '✉',
          invoice: 'F-1024',
        } as import('@warlockcode/warui').WarSpeedDialAction,
      ];
      d.addEventListener('war-select', (event) =>
        log(
          (event as CustomEvent<{ action: Record<string, unknown> }>).detail
            .action['invoice'],
        ),
      );
    },
    code: "d.actions = [{ id: 'a', label: 'Send invoice', icon: '✉', invoice: 'F-1024' } as import('@warlockcode/warui').WarSpeedDialAction];\nd.addEventListener('war-select', (event) => log((event as CustomEvent<{ action: Record<string, unknown> }>).detail.action['invoice']));",
  },
);
