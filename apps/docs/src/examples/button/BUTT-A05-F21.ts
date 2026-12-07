import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A05-F21',
  title: 'Programmatic activation',
  description: 'activate() and press() respect every guard.',
  expectedBehavior: 'The log reports whether the programmatic call ran.',
  attributes: [],
  setup(element, log) {
    const api = element as unknown as { activate(): Promise<boolean> };
    queueMicrotask(() => {
      void api.activate().then((ran) => log(`activate() ran: ${ran}`));
    });
  },
});
