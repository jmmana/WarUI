/** The seek bar: buffered ranges, chapters, preview and the slider. */
import { html, nothing, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import {
  formatMediaTime,
  getSpokenMediaTime,
} from '../../controllers/media-time.js';
import { getChapterAt, getChapterList } from './video-player-chapters.js';
import type { ControlsController } from './controls-controller.js';
import type { WarVideoPlayer } from './war-video-player.js';

/** The part of the media that the bar shows. */
export interface Timeline {
  start: number;
  /** 0 while the length is unknown or the stream is live. */
  length: number;
  /** Position from the start. */
  at: number;
}

/** Gets the part of the media shown: the clip, or everything. */
export function getTimeline(host: WarVideoPlayer): Timeline {
  const start = host.startTime;
  const end = host.endTime > 0 ? host.endTime : host.duration;
  const length = Number.isFinite(end) ? Math.max(0, end - start) : 0;
  const at = Math.min(Math.max(host.currentTime - start, 0), length);
  return { start, length, at };
}

const formatPercent = (value: number, length: number): string =>
  `${length ? Math.min(100, Math.max(0, (value / length) * 100)) : 0}%`;

/** Renders the ranges already downloaded. */
function renderBuffered(host: WarVideoPlayer, line: Timeline): unknown {
  const ranges = host.buffered;
  const spans = [];
  for (let index = 0; index < (ranges?.length ?? 0); index++) {
    const from = Math.max(0, ranges!.start(index) - line.start);
    const to = Math.min(line.length, ranges!.end(index) - line.start);
    if (to > from)
      spans.push(
        html`<span
          class="buffered"
          part="buffered"
          style="left:${formatPercent(from, line.length)};width:${formatPercent(to - from, line.length)}"
        ></span>`,
      );
  }
  return spans;
}

/** Renders a gap where each chapter begins. */
function renderChapterMarks(host: WarVideoPlayer, line: Timeline): unknown {
  return repeat(
    getChapterList(host).filter(
      (chapter) =>
        chapter.startTime > line.start &&
        chapter.startTime < line.start + line.length,
    ),
    (chapter) => chapter.startTime,
    (chapter) =>
      html`<span
        class="chapter"
        part="chapter"
        style="left:${formatPercent(chapter.startTime - line.start, line.length)}"
      ></span>`,
  );
}

/** Renders the time and chapter under the pointer. */
function renderPreview(
  controller: ControlsController,
  line: Timeline,
): unknown {
  const { host, preview } = controller;
  if (preview === null || !line.length) return nothing;
  const at = preview * line.length;
  const chapter = getChapterAt(host, line.start + at)?.title;
  return html`<span
    class="preview"
    part="preview"
    aria-hidden="true"
    style="left:clamp(3rem, ${preview * 100}%, calc(100% - 3rem))"
  >
    ${chapter ? html`<span>${chapter}</span>` : nothing}
    <span>${formatMediaTime(at, host.textLocale)}</span>
  </span>`;
}

/** Gets the position as a screen reader should say it. */
function getValueText(host: WarVideoPlayer, line: Timeline): string {
  const locale = host.textLocale;
  const text = host.getText('videoTimeOf', {
    time: getSpokenMediaTime(line.at, locale),
    duration: getSpokenMediaTime(line.length, locale),
  });
  const chapter = getChapterAt(host, line.start + line.at)?.title;
  return chapter ? `${text}, ${chapter}` : text;
}

/** Renders the seek bar. Time runs left to right in every language. */
export function renderTimeline(
  controller: ControlsController,
  line: Timeline,
): TemplateResult {
  const { host } = controller;
  const handleMove = (event: PointerEvent) => {
    const box = (event.currentTarget as Element).getBoundingClientRect();
    const fraction = (event.clientX - box.left) / box.width;
    controller.setPreview(Math.min(1, Math.max(0, fraction)));
  };
  return html`<div
    class="timeline"
    part="seek"
    dir="ltr"
    @pointermove=${handleMove}
    @pointerleave=${() => controller.setPreview(null)}
    @pointerup=${() => controller.setPreview(null)}
  >
    <span class="rail">
      ${renderBuffered(host, line)}
      <span
        class="played"
        part="played"
        style="width:${formatPercent(line.at, line.length)}"
      ></span>
      ${renderChapterMarks(host, line)}
    </span>
    ${renderPreview(controller, line)}
    <input
      class="seek"
      type="range"
      min="0"
      step="any"
      max=${line.length || 1}
      .value=${String(line.at)}
      ?disabled=${!line.length}
      aria-label=${host.getText('videoSeek')}
      aria-valuetext=${getValueText(host, line)}
      @input=${(event: Event) =>
        host.seek(
          line.start + Number((event.target as HTMLInputElement).value),
        )}
    />
  </div>`;
}
