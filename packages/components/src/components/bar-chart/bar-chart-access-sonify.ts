import type { WarBarChartSonifyPoint } from './bar-chart-access.js';
import type { AccessController } from './bar-chart-access.js';

/** Plays the tone of one bar. */
export function handleBar(
  c: AccessController,
  id: string,
  source: 'focus' | 'playback',
): void {
  const sound = c.options.sonification;
  if (!sound) return;
  const bars = c.host.barList();
  const bar = bars.find((b) => b.id === id);
  if (!bar) return;
  const values = bars.map((b) => b.value);
  const low = Math.min(...values);
  const range = Math.max(...values) - low;
  const point: WarBarChartSonifyPoint = {
    value: bar.value,
    normalized: range ? (bar.value - low) / range : 1,
    seriesIndex: bar.seriesIndex,
    categoryIndex: bar.categoryIndex,
    source,
  };
  sound.onSonify(point);
  c.host.emit('sonify', point);
}

/** Plays every bar in order, moving the focus ring with the sound. */
export function handleSonification(c: AccessController): void {
  if (c.playing) return;
  c.playing = true;
  const next = () => {
    const bars = c.host.barList();
    const bar = bars[c.at];
    if (!bar) return c.stop();
    c.host.focusBar(bar.category, bar.series);
    c.sonify(bar.id, 'playback');
    c.host.emit('playback-progress', {
      index: c.at,
      total: bars.length,
    });
    c.at += 1;
    c.playTimer = setTimeout(next, c.options.sonification?.step ?? 250);
  };
  next();
}

/** Pauses the playback. */
export function handleSonificationPause(c: AccessController): void {
  c.playing = false;
  clearTimeout(c.playTimer);
}

/** Stops the playback. */
export function handleSonificationStop(c: AccessController): void {
  c.pause();
  c.at = 0;
}
