import { afterEach, describe, expect, it } from 'vitest';
import './war-audio-player.js';
import {
  createAudioPlayerBench,
  audioPlayerSettle,
  audioPlayerQuery,
  audioPlayerQueryAll,
  audioPlayerStubFetch,
  audioPlayerStubMediaSession,
} from './audio-player-testkit.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('A03 features', () => {
  it('AUDI-A03-F01 Chapter markers on the timeline', async () => {
    const bench = await createAudioPlayerBench({ chapters: [{ title: 'Intro', startTime: 0, endTime: 30 }, { title: 'Main', startTime: 30 }] });
    const { s, F, log } = bench;
    const u = () => audioPlayerSettle(s);
    const qa = (sel: string) => audioPlayerQueryAll(s, sel);
    expect(qa('.tick').length).toBe(2);
    expect(s.currentChapter).toBe(0);
    F.tick(40);
    await u();
    expect(s.currentChapter).toBe(1);
    expect(log.d('war-chapter-change').index).toBe(1);
    s.showChapterTicks = false;
    await u();
    expect(qa('.tick').length).toBe(0);
  });

  it('AUDI-A03-F02 Chapter list and next or previous navigation', async () => {
    const bench = await createAudioPlayerBench({ showChapterList: true, chapters: [{ title: 'Intro', startTime: 0 }, { title: 'Main', startTime: 30 }, { title: 'End', startTime: 70 }] });
    const { s, F } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    const qa = (sel: string) => audioPlayerQueryAll(s, sel);
    const click = async (sel: string) => {
      q(sel).click();
      await u();
    };
    await click('.chapters-button');
    expect(qa('.menu button').length).toBe(3);
    qa('.menu button')[2]!.click();
    await u();
    expect(F.time).toBe(70);
    expect(qa('.menu').length).toBe(0);
    s.prevChapter();
    expect(F.time).toBe(30);
    s.nextChapter();
    expect(F.time).toBe(70);
    s.goToChapter(0);
    expect(F.time).toBe(0);
  });

  it('AUDI-A03-F03 Synchronized transcript panel', async () => {
    const bench = await createAudioPlayerBench({ showTranscript: true });
    const { s, F, log } = bench;
    const u = () => audioPlayerSettle(s);
    const qa = (sel: string) => audioPlayerQueryAll(s, sel);
    const stubFetch = audioPlayerStubFetch;
    const restore = stubFetch({ 't.vtt': 'WEBVTT\n\n00:00:00.000 --> 00:00:05.000\nHello\n\n00:00:05.000 --> 00:00:10.000\nWorld' });
    s.transcriptSrc = 't.vtt';
    await u();
    await u();
    expect(qa('.transcript li').length).toBe(2);
    F.tick(6);
    await u();
    expect(qa('.transcript li')[1]!.getAttribute('data-active')).toBe('true');
    expect(log.d('war-cue-change').index).toBe(1);
    qa('.transcript li button')[0]!.click();
    expect(F.time).toBe(0);
    restore();
  });

  it('AUDI-A03-F04 Transcript search with jump to match', async () => {
    const bench = await createAudioPlayerBench({ showTranscript: true, cues: [{ start: 0, end: 5, text: 'Canción' }, { start: 5, end: 10, text: 'World' }] });
    const { s, F } = bench;
    const u = () => audioPlayerSettle(s);
    const qa = (sel: string) => audioPlayerQueryAll(s, sel);
    expect(s.searchTranscript('CANCION')).toEqual([0]);
    expect(s.searchTranscript('wor')).toEqual([1]);
    s.jumpToHit(0);
    expect(F.time).toBe(5);
    await u();
    expect(qa('.transcript li')[1]!.getAttribute('data-hit')).toBe('true');
    s.accentInsensitiveSearch = false;
    expect(s.searchTranscript('cancion')).toEqual([]);
  });

  it('AUDI-A03-F05 Single-line caption bar', async () => {
    const bench = await createAudioPlayerBench({ showCaptions: true, cues: [{ start: 0, end: 5, text: 'Hello' }, { start: 5, end: 10, text: 'World' }] });
    const { s, F } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    F.tick(1);
    await u();
    expect(q('.captions').textContent).toBe('Hello');
    F.tick(7);
    await u();
    expect(q('.captions').textContent).toBe('World');
    s.showCaptions = false;
    await u();
    expect(q('.captions')).toBeNull();
  });

  it('AUDI-A03-F06 Word-level read-along highlighting', async () => {
    const bench = await createAudioPlayerBench({ showTranscript: true, wordHighlight: true, cues: [{ start: 0, end: 4, text: 'Hello big world', words: [{ start: 0, end: 1, text: 'Hello' }, { start: 1, end: 2, text: 'big' }, { start: 2, end: 4, text: 'world' }] }] });
    const { s, F } = bench;
    const u = () => audioPlayerSettle(s);
    const q = (sel: string) => audioPlayerQuery(s, sel);
    F.tick(1.5);
    await u();
    expect(s.activeWord).toBe(1);
    expect(q('.word.on').textContent?.trim()).toBe('big');
    F.tick(3);
    await u();
    expect(q('.word.on').textContent?.trim()).toBe('world');
  });

  it('AUDI-A03-F07 Caption and transcript language switcher', async () => {
    const bench = await createAudioPlayerBench({ tracks: [{ srclang: 'en', src: 'en.vtt' }, { srclang: 'es', src: 'es.vtt' }] });
    const { s, log } = bench;
    const stubFetch = audioPlayerStubFetch;
    const restore = stubFetch({
      'en.vtt': 'WEBVTT\n\n00:00:00.000 --> 00:00:05.000\nHello',
      'es.vtt': 'WEBVTT\n\n00:00:00.000 --> 00:00:05.000\nHola',
    });
    await s.setCaptionTrack('en');
    expect(s.cues[0]!.text).toBe('Hello');
    await s.setCaptionTrack('es');
    expect(s.cues[0]!.text).toBe('Hola');
    expect(s.activeTrackLang).toBe('es');
    expect(log.n('war-track-change')).toBe(2);
    restore();
  });

  it('AUDI-A03-F08 Speaker badges and filter', async () => {
    const bench = await createAudioPlayerBench({ showTranscript: true, showSpeakers: true, cues: [{ start: 0, end: 5, text: 'Hi', speaker: 'Ana' }, { start: 5, end: 9, text: 'Hello', speaker: 'Luis' }, { start: 9, end: 12, text: 'Bye', speaker: 'Ana' }] });
    const { s, log } = bench;
    const u = () => audioPlayerSettle(s);
    const qa = (sel: string) => audioPlayerQueryAll(s, sel);
    expect(s.speakers).toEqual(['Ana', 'Luis']);
    expect(qa('.transcript b').length).toBe(3);
    s.setSpeakerFilter('Ana');
    await u();
    expect(qa('.transcript li').length).toBe(2);
    expect(log.d('war-speaker-filter').speaker).toBe('Ana');
  });

  it('AUDI-A03-F09 Bookmarks and shareable timestamp links', async () => {
    const bench = await createAudioPlayerBench({ syncUrlParam: 't' });
    const { s, F, log } = bench;
    const make = createAudioPlayerBench;
    expect(s.getShareUrl(30)).toContain('t=30');
    F.tick(12);
    s.addBookmark(undefined, 'Funny');
    expect(s.bookmarks).toEqual([{ time: 12, label: 'Funny' }]);
    expect(log.d('war-bookmark-add').time).toBe(12);
    history.replaceState(null, '', '?t=21');
    const other = await make({ syncUrlParam: 't' });
    expect(other.F.time).toBe(21);
    history.replaceState(null, '', '/');
  });

  it('AUDI-A03-F10 Transcript export and copy', async () => {
    const bench = await createAudioPlayerBench({ cues: [{ start: 0, end: 5, text: 'Hello' }, { start: 5, end: 10, text: 'World' }] });
    const { s } = bench;
    expect(s.exportTranscript('txt')).toBe('Hello\nWorld');
    expect(s.exportTranscript('vtt').startsWith('WEBVTT')).toBe(true);
    expect(s.exportTranscript('srt')).toContain('1\n00:00:00,000 --> 00:00:05,000\nHello');
    expect(JSON.parse(s.exportTranscript('json'))).toHaveLength(2);
    let copied = '';
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: (text: string) => Promise.resolve(void (copied = text)) },
      configurable: true,
    });
    expect(await s.copyTranscript()).toBe(true);
    expect(copied).toBe('Hello\nWorld');
  });

  it('AUDI-A03-F11 Audio description track toggle', async () => {
    const bench = await createAudioPlayerBench({ audioDescriptionSrc: 'ad.mp3' });
    const { s, F, log } = bench;
    const u = () => audioPlayerSettle(s);
    F.tick(50);
    s.toggleAudioDescription();
    await u();
    await u();
    expect(F.media.src).toBe('ad.mp3');
    expect(F.time).toBe(50);
    expect(log.d('war-ad-change').active).toBe(true);
    s.toggleAudioDescription();
    await u();
    await u();
    expect(F.media.src).toBe('a.mp3');
  });

  it('AUDI-A03-F12 Media Session lock-screen integration', async () => {
    const bench = await createAudioPlayerBench({});
    const { s, F } = bench;
    const u = () => audioPlayerSettle(s);
    const stubSession = audioPlayerStubMediaSession;
    const session = stubSession();
    s.trackTitle = 'Episode 1';
    s.artist = 'Ada';
    await u();
    expect(session.session.metadata?.title).toBe('Episode 1');
    session.handlers.play!();
    await u();
    expect(s.playing).toBe(true);
    expect(session.session.playbackState).toBe('playing');
    session.handlers.seekforward!();
    expect(F.time).toBe(30);
    session.handlers.pause!();
    await u();
    expect(s.playing).toBe(false);
    session.restore();
  });
});
