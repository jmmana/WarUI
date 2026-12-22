import { afterEach, expect, it, vi } from 'vitest';
import { getAudioPlayerFake } from './audio-player-testkit-fake.js';
import { audioPlayerLog, audioPlayerSettle } from './audio-player-testkit.js';
import { WarAudioPlayer } from './war-audio-player.js';

const VTT = 'WEBVTT\n\n00:00:00.000 --> 00:00:50.000\nHello\n';
const tick = () => new Promise((done) => setTimeout(done, 0));

/** Holds a feature back until the returned function is called. */
function holdFeature(name: 'transcript' | 'visualizer') {
  const feature = WarAudioPlayer.features[name];
  const real = feature.load.bind(feature);
  let release!: () => void;
  const gate = new Promise<void>((done) => (release = done));
  vi.spyOn(feature, 'load').mockImplementation(() => gate.then(real));
  return release;
}

async function makePlayer(props: Record<string, unknown>) {
  const el = document.createElement('war-audio-player');
  const fake = getAudioPlayerFake(el);
  const log = audioPlayerLog(el);
  Object.assign(el, { src: 'a.mp3', label: 'Player' }, props);
  document.body.append(el);
  await tick();
  fake.meta(100);
  await tick();
  return { el, fake, log };
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('fetches the transcript once and repeats no cue change when it arrives', async () => {
  const request = vi.fn(() => Promise.resolve(new Response(VTT)));
  vi.stubGlobal('fetch', request);
  const release = holdFeature('transcript');
  const { el, fake, log } = await makePlayer({
    transcriptSrc: 'a.vtt',
    autoGeneratePeaks: false,
  });
  await vi.waitFor(() => expect(el.cues).toHaveLength(1));
  fake.tick(10);
  await tick();
  expect(log.n('war-cue-change')).toBe(1);
  release();
  await audioPlayerSettle(el);
  fake.tick(11);
  await audioPlayerSettle(el);
  expect(request).toHaveBeenCalledTimes(1);
  expect(log.n('war-cue-change')).toBe(1);
});

it('asks for no new peaks when the visualizer arrives', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => new Promise<Response>(() => undefined)),
  );
  const release = holdFeature('visualizer');
  const peaks = vi.spyOn(
    WarAudioPlayer.prototype as unknown as { maybePeaks(): void },
    'maybePeaks',
  );
  const { el } = await makePlayer({ visualizer: 'bars' });
  await new Promise((done) => setTimeout(done, 20));
  const before = peaks.mock.calls.length;
  release();
  await audioPlayerSettle(el);
  expect(peaks).toHaveBeenCalledTimes(before);
});
