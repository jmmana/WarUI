/** WebVTT and SRT reading; loaded when a transcript file is fetched. */
import type { WarAudioPlayerCue } from './audio-player-model-part-1.js';

/** Gets stamp. */
export function getStamp(raw: string): number {
  const parts = raw.trim().replace(',', '.').split(':').map(Number);
  return parts.reduce((total, part) => total * 60 + (part || 0), 0);
}


/** Parses WebVTT or SRT text into cues. */
export function parseAudioPlayerCues(text: string): WarAudioPlayerCue[] {
  const cues: WarAudioPlayerCue[] = [];
  const blocks = text.replace(/\r/g, '').split(/\n{2,}/);
  for (const block of blocks) {
    const lines = block.split('\n').filter((l) => l.trim());
    const at = lines.findIndex((l) => l.includes('-->'));
    if (at < 0) continue;
    const [a, b] = lines[at]!.split('-->');
    const body = lines.slice(at + 1).join('\n');
    const voice = /^<v\s+([^>]+)>/.exec(body);
    const cue: WarAudioPlayerCue = {
      start: getStamp(a ?? '0'),
      end: getStamp((b ?? '0').trim().split(/\s/)[0] ?? '0'),
      text: body.replace(/<[^>]+>/g, '').trim(),
    };
    if (voice) cue.speaker = voice[1]!.trim();
    cues.push(cue);
  }
  return cues.sort((x, y) => x.start - y.start);
}
