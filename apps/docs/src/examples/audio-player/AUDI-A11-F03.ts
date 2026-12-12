import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A11-F03',
  "Shared resize observation",
  "Many players share one ResizeObserver instead of one each.",
  {
    props: {},
    run: async ({ s, make }) => {
      const extra = [await make({}), await make({})];
      const stats = (customElements.get('war-audio-player') as unknown as { getSharedObserverStats: () => { observers: number; targets: number } }).getSharedObserverStats();
      extra[0]!.s.remove();
      extra[1]!.s.remove();
    },
    code: "const extra = [await make({}), await make({})];\nconst stats = (customElements.get('war-audio-player') as unknown as { getSharedObserverStats: () => { observers: number; targets: number } }).getSharedObserverStats();\nextra[0]!.s.remove();\nextra[1]!.s.remove();",
  },
);
