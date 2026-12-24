import type { Example } from '../../lib/examples.js';
import {
  VIDEO_SAMPLE,
  renderVideoPlayer,
  videoPlayerSources,
} from '../../lib/video-player-example.js';

const METRICS = ['fps', 'resources', 'modules', 'profiles', 'timings'] as const;

async function renderPlayer(
  box: HTMLElement,
  properties: Parameters<typeof renderVideoPlayer>[1],
) {
  const host = box.appendChild(box.ownerDocument.createElement('div'));
  const player = await renderVideoPlayer(host, properties);
  // This example reports through the overlay, not through an event line.
  host.querySelector('p')!.remove();
  player.style.inlineSize = '20rem';
  return player;
}

const example: Example = {
  featureId: 'VIDE-A21-F25',
  title: 'Performance debug overlay',
  description:
    'A development module, imported on its own, that shows over each player what it renders, holds and has loaded.',
  expectedBehavior:
    'The playing player shows its render rate. The paused player, less than half visible in the scroll box, shows "suspended" with 0 renders. Turning the overlay off removes its DOM and listeners.',
  element: 'war-video-player',
  status: 'stable',
  controls: [
    { name: 'overlay', label: 'Overlay', type: 'checkbox', default: true },
    ...METRICS.map((name) => ({
      name,
      label: `Metric: ${name}`,
      type: 'checkbox' as const,
      default: true,
    })),
    {
      name: 'position',
      label: 'Position',
      type: 'select',
      default: 'top-right',
      options: ['top-left', 'top-right', 'bottom-left', 'bottom-right'].map(
        (value) => ({ value, label: value }),
      ),
    },
    {
      name: 'dataSaver',
      label: 'Simulate data saver',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: videoPlayerSources(
    '',
    `player.sources = sources;\n  // Development only: import it on demand.\n  const { toggleDebugOverlay } = await import('@warlockcode/warui/components/video-player/debug-overlay');\n  await player.updateComplete;\n  toggleDebugOverlay(player, true, { position: 'top-right' });`,
  ),
  async render(target, values) {
    const { toggleDebugOverlay, getDebugResources } =
      await import('@warlockcode/warui/components/video-player/debug-overlay');
    const document = target.ownerDocument;
    const box = document.createElement('div');
    box.style.cssText = 'max-block-size: 16rem; overflow: auto';
    box.tabIndex = 0;
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'Two players');
    const total = document.createElement('p');
    target.replaceChildren(box, total);
    const playing = await renderPlayer(box, {
      sources: VIDEO_SAMPLE.sources,
      preload: 'metadata',
      muted: true,
      loop: true,
      autoplay: true,
    });
    const paused = await renderPlayer(box, {});
    for (const player of [playing, paused])
      toggleDebugOverlay(player, Boolean(values.overlay), {
        position: String(values.position ?? 'top-right') as 'top-right',
        metrics: METRICS.filter((name) => values[name] !== false),
        dataSaver: Boolean(values.dataSaver),
      });
    total.textContent = `Overlay resources: ${JSON.stringify(getDebugResources())}`;
  },
};

export default example;
