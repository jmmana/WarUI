import type { Example } from '../../lib/examples.js';
import {
  VIDEO_SAMPLE,
  renderVideoPlayer,
  videoPlayerSources,
} from '../../lib/video-player-example.js';

/** A stand-in for hls.js or dash.js: the page supplies the real library. */
const adapter = {
  canPlay: (source: { type?: string }) => source.type === 'application/x-demo',
  attach(video: HTMLVideoElement, source: { src: string }) {
    video.src = source.src;
    return () => video.removeAttribute('src');
  },
};

const example: Example = {
  featureId: 'VIDE-A02-F01',
  title: 'Streaming adapter',
  description:
    'An adapter object connects an HLS or DASH library that your page supplies; WarUI depends on none.',
  expectedBehavior:
    'The adapter takes the sources it recognises and is detached when the source changes; the browser plays the rest.',
  element: 'war-video-player',
  status: 'stable',
  controls: [],
  sources: videoPlayerSources(
    '',
    `player.adapter = {\n    canPlay: (source) => source.src.endsWith('.m3u8') && Hls.isSupported(),\n    attach(video, source, { fail }) {\n      const hls = new Hls();\n      hls.on(Hls.Events.ERROR, (_, data) => data.fatal && fail('network'));\n      hls.loadSource(source.src);\n      hls.attachMedia(video);\n      return () => hls.destroy();\n    },\n  };\n  player.src = 'stream.m3u8';`,
  ),
  async render(target, values) {
    await renderVideoPlayer(target, {
      sources: [
        { src: VIDEO_SAMPLE.sources[0].src, type: 'application/x-demo' },
      ],
      adapter,
    });
  },
};

export default example;
