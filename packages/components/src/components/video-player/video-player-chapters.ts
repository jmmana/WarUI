/** Chapters from the `chapters` property or from a chapters track. */
import type { VideoPlayerBase } from './video-player-base.js';
import type { WarVideoChapter } from './video-player-types.js';

/** Gets the chapters in use, ordered by start. */
export function getChapterList(
  host: VideoPlayerBase,
): readonly WarVideoChapter[] {
  const list = host.chapters?.length ? host.chapters : host.textChapters;
  return [...(list ?? [])].sort((a, b) => a.startTime - b.startTime);
}

/** Gets the chapter that holds a position. */
export function getChapterAt(
  host: VideoPlayerBase,
  time: number,
): WarVideoChapter | null {
  let found: WarVideoChapter | null = null;
  for (const chapter of getChapterList(host))
    if (chapter.startTime <= time) found = chapter;
  return found;
}
