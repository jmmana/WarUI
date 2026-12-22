import { audioPlayerLabels } from './audio-player-model.js';

/** Adds a feature's texts to the label tables, keeping the ones already there. */
export function setAudioPlayerLabelDefaults(
  en: Record<string, string>,
  es: Record<string, string>,
): void {
  for (const [table, texts] of [
    [audioPlayerLabels.en!, en],
    [audioPlayerLabels.es!, es],
  ] as const)
    Object.assign(table, { ...texts, ...table });
}
