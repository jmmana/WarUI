import { toolingExample } from '../../lib/tooling-example.js';

export default toolingExample({
  featureId: 'BUTT-A14-F20',
  title: 'Zero telemetry by default, with a verifiable network monitor',
  description:
    'The monitor watches fetch, XMLHttpRequest and beacons while the button is used.',
  tag: 'war-button',
  markup: '<war-button>Use me</war-button>',
  code: '// Watch your network panel: using the button requests nothing.',
  actions: [
    [
      'Click it 20 times under the monitor',
      async (element) => {
        const view = element.ownerDocument.defaultView!;
        const { fetch } = view;
        const open = view.XMLHttpRequest.prototype.open;
        const beacon = view.navigator.sendBeacon;
        let requests = 0;
        const count = () => {
          requests += 1;
        };
        view.fetch = (...args) => {
          count();
          return fetch.apply(view, args);
        };
        view.XMLHttpRequest.prototype.open = function (
          this: XMLHttpRequest,
          ...args: Parameters<XMLHttpRequest['open']>
        ) {
          count();
          open.apply(this, args);
        } as typeof open;
        view.navigator.sendBeacon = (...args) => {
          count();
          return beacon.apply(view.navigator, args);
        };
        try {
          for (let i = 0; i < 20; i += 1) element.click();
          await new Promise((resolve) => setTimeout(resolve, 200));
        } finally {
          view.fetch = fetch;
          view.XMLHttpRequest.prototype.open = open;
          view.navigator.sendBeacon = beacon;
        }
        return `network requests observed: ${requests}`;
      },
    ],
  ],
});
