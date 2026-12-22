import type { WarVideoPlayer } from '@warlockcode/warui';
import type { Example } from './examples.js';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
const sample = (name: string): string => `${base}/samples/video/${name}`;

/** Small silent files made for these examples. */
export const VIDEO_SAMPLE = {
  sources: [
    { src: sample('sample.webm'), type: 'video/webm' },
    { src: sample('sample.mp4'), type: 'video/mp4' },
  ],
  poster: sample('poster.jpg'),
  tracks: [
    { src: sample('captions-en.vtt'), srclang: 'en', label: 'English' },
    { src: sample('captions-es.vtt'), srclang: 'es', label: 'Español' },
  ],
  chapters: [
    { title: 'Opening', startTime: 0 },
    { title: 'The colours', startTime: 4 },
    { title: 'Closing', startTime: 8 },
  ],
} as const;

/** The same markup for every framework, with its own tag and source binding. */
export function videoPlayerSources(
  attributes = '',
  script = 'player.sources = sources;',
): Example['sources'] {
  return {
    html: `<war-video-player${attributes}></war-video-player>\n<script type="module">\n  const player = document.querySelector('war-video-player');\n  ${script}\n</script>`,
    react: `<WarVideoPlayer sources={sources}${attributes} />`,
    angular: `<war-video-player-angular [sources]="sources"${attributes}></war-video-player-angular>`,
    vue: `<WarVideoPlayer :sources="sources"${attributes} />`,
    blazor: `<WarVideoPlayer Sources="sources"${attributes} />`,
  };
}

/** Puts a player with a line for its last event in `target`. */
export async function renderVideoPlayer(
  target: HTMLElement,
  properties: Partial<WarVideoPlayer>,
  events: readonly string[] = [],
): Promise<WarVideoPlayer> {
  await import('@warlockcode/warui/components/video-player/war-video-player');
  const document = target.ownerDocument;
  const player = document.createElement('war-video-player');
  const output = document.createElement('p');
  output.setAttribute('aria-live', 'polite');
  player.style.maxInlineSize = '40rem';
  Object.assign(player, {
    sources: VIDEO_SAMPLE.sources,
    poster: VIDEO_SAMPLE.poster,
    preload: 'none',
    ...properties,
  });
  for (const name of events)
    player.addEventListener(name, (event) => {
      const detail = (event as CustomEvent).detail as unknown;
      output.textContent = `${name} ${JSON.stringify(detail)}`;
    });
  target.replaceChildren(player, output);
  await player.updateComplete;
  return player;
}
