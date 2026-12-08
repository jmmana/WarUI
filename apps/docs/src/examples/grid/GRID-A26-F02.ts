import { createEnvelopeEvents } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import {
  createPeopleGrid,
  mountGridDemo,
  mountGridView,
} from './_demo/index.js';

const source = `const events = createEnvelopeEvents(grid, "orders");
events.on("sortChanged", (e) => log(e.gridId, e.timestamp));
events.once("sortChanged", first);`;

export default {
  featureId: 'GRID-A26-F02',
  title: 'Typed event subscription (on, off, once)',
  description:
    'Subscribe with typed payloads that always carry the source gridId and a timestamp.',
  expectedBehavior:
    'Header sorting logs each event with the grid id; a once subscription fires one time.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createEnvelopeEvents',
      description:
        'on, off and once with gridId and timestamp in each payload.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const grid = createPeopleGrid(500);
    const demo = mountGridDemo(target, {
      grid,
      label: 'First grid',
      height: 260,
    });
    const second = createPeopleGrid(500);
    mountGridView(demo.box('Second grid'), second, {
      label: 'Second grid',
      height: 220,
    });
    void second;
    const log = demo.log('Event log');
    const events = createEnvelopeEvents(grid, 'orders');
    let offAll: (() => void) | undefined;
    const subscribe = () => {
      offAll?.();
      offAll = events.on('sortChanged', (e) =>
        log.add(`sortChanged ${e.gridId} ${e.timestamp > 0 ? 'ts' : ''}`),
      );
    };
    subscribe();
    demo.button('Subscribe once', () => {
      events.once('sortChanged', () => log.add('once fired'));
    });
    demo.button('Unsubscribe', () => {
      offAll?.();
      log.add('unsubscribed');
    });
  },
} satisfies Example;
