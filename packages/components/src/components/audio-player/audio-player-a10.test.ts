import { afterEach, describe, expect, it } from 'vitest';
import './war-audio-player.js';
import {
  createAudioPlayerBench,
  audioPlayerSettle,
  audioPlayerQuery,
  audioPlayerHeadless,
  audioPlayerModel,
  getAudioPlayerFake,
  audioPlayerWrapper,
} from './audio-player-testkit.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('A10 features', () => {
  it('AUDI-A10-F01 Plain JavaScript custom element', async () => {
    await createAudioPlayerBench({});
    const fake = getAudioPlayerFake;
    const el = document.createElement('war-audio-player');
    fake(el);
    el.setAttribute('skip-forward-seconds', '10');
    el.setAttribute('show-skip-buttons', '');
    el.setAttribute('volume', '0.5');
    document.body.append(el);
    await el.updateComplete;
    expect(el).toBeInstanceOf(customElements.get('war-audio-player')!);
    expect(el.skipForwardSeconds).toBe(10);
    expect(el.showSkipButtons).toBe(true);
    expect(el.volume).toBe(0.5);
    let plays = 0;
    el.addEventListener('war-play', () => plays++);
    await el.play();
    expect(plays).toBe(1);
  });

  it('AUDI-A10-F02 React component', async () => {
    await createAudioPlayerBench({});
    const wrapper = audioPlayerWrapper;
    const react = wrapper('react');
    expect(react).toContain('export const WarAudioPlayer = forwardRef');
    expect(react).toContain('onPlay?: (event: CustomEvent<unknown>) => void;');
    expect(react).toContain('export interface WarAudioPlayerProps');
  });

  it('AUDI-A10-F03 React slot projection', async () => {
    const bench = await createAudioPlayerBench({});
    const { s } = bench;
    const q = (sel: string) => audioPlayerQuery(s, sel);
    const wrapper = audioPlayerWrapper;
    const react = wrapper('react');
    for (const slot of ['actions-start', 'actions-end', 'metadata-extra']) {
      expect(react).toContain(`slot: '${slot}'`);
      expect(q(`slot[name="${slot}"]`)).toBeTruthy();
    }
  });

  it('AUDI-A10-F04 Angular component', async () => {
    await createAudioPlayerBench({});
    const wrapper = audioPlayerWrapper;
    const angular = wrapper('angular');
    expect(angular).toContain('export class WarAudioPlayer');
    expect(angular).toContain('readonly volume = input<');
    expect(angular).toContain('readonly play = output<');
  });

  it('AUDI-A10-F05 Angular imperative control', async () => {
    const bench = await createAudioPlayerBench({ playlist: [{ src: '1.mp3', title: 'One' }, { src: '2.mp3', title: 'Two' }] });
    const { s } = bench;
    const u = () => audioPlayerSettle(s);
    const wrapper = audioPlayerWrapper;
    s.selectTrack(1);
    await u();
    expect(s.trackTitle).toBe('Two');
    s.moveTrack(1, 0);
    expect(s.queue[0]!.title).toBe('Two');
    await s.play();
    expect(s.playing).toBe(true);
    expect(wrapper('angular')).toContain('readonly playlist = input<');
  });

  it('AUDI-A10-F06 Vue component', async () => {
    await createAudioPlayerBench({});
    const wrapper = audioPlayerWrapper;
    const vue = wrapper('vue');
    expect(vue).toContain('export const WarAudioPlayer = defineComponent');
    expect(vue).toContain("emit('play', event)");
    expect(vue).toContain('emits: {');
  });

  it('AUDI-A10-F07 Blazor component', async () => {
    await createAudioPlayerBench({});
    const wrapper = audioPlayerWrapper;
    const blazor = wrapper('blazor');
    expect(blazor).toContain('public partial class WarAudioPlayer');
    expect(blazor).toContain('[Parameter] public bool? Playing { get; set; }');
    expect(blazor).toContain('[Parameter] public EventCallback<JsonElement> OnPlay { get; set; }');
  });

  it('AUDI-A10-F08 SSR with declarative shadow DOM', async () => {
    await createAudioPlayerBench({});
    const model = audioPlayerModel;
    const html = model.audioPlayerRenderToString({ src: 'a.mp3', variant: 'card', loading: true });
    expect(html).toContain('<war-audio-player src="a.mp3" variant="card" loading>');
    expect(html).toContain('<template shadowrootmode="open">');
    expect(html).toContain('class="skeleton"');
    expect(html).toContain('role="region"');
  });

  it('AUDI-A10-F09 Tree-shakeable modules', async () => {
    await createAudioPlayerBench({});
    const model = audioPlayerModel;
    expect(Object.keys(model)).toContain('audioPlayerParseCues');
    expect(Object.keys(model)).toContain('audioPlayerFormatTime');
    expect(model.audioPlayerFormatTime(65)).toBe('1:05');
    expect(model.audioPlayerParseCues('00:00:01.000 --> 00:00:02.000\nHi')[0]!.text).toBe('Hi');
  });

  it('AUDI-A10-F10 Scoped element registration', async () => {
    await createAudioPlayerBench({});

    const Player = customElements.get('war-audio-player') as unknown as { registerAs: (prefix: string) => string };
    const tag = Player.registerAs('acme');
    expect(tag).toBe('acme-audio-player');
    const scoped = document.createElement(tag);
    document.body.append(scoped);
    expect(scoped).toBeInstanceOf(customElements.get('war-audio-player')!);
    expect(customElements.get('acme-audio-player')).toBeTruthy();
  });

  it('AUDI-A10-F11 Global defaults provider', async () => {
    await createAudioPlayerBench({});
    const model = audioPlayerModel;
    const make = createAudioPlayerBench;
    model.audioPlayerConfigure({ volume: 0.3, skipForwardSeconds: 45 });
    const other = await make({});
    expect(other.s.volume).toBe(0.3);
    expect(other.s.skipForwardSeconds).toBe(45);
    model.audioPlayerConfigure({ volume: 1, skipForwardSeconds: 30 });
    const normal = await make({});
    expect(normal.s.volume).toBe(1);
  });

  it('AUDI-A10-F12 Headless audio engine', async () => {
    const bench = await createAudioPlayerBench({});
    const { F } = bench;
    const headless = audioPlayerHeadless;
    let changes = 0;
    const c = headless({ media: F.media, onChange: () => changes++ });
    await F.media.play();
    F.tick(5);
    expect(changes).toBeGreaterThan(1);
    expect(c.getState().currentTime).toBe(5);
    expect(c.getScrubberProps().role).toBe('slider');
    c.destroy();
    const after = changes;
    F.tick(6);
    expect(changes).toBe(after);
  });
});
