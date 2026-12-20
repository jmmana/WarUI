import { html, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import type { CardMediaTrack } from './card-layout.js';

export const MEDIA_POSITIONS = ['top', 'start', 'end', 'bottom'] as const;

export const OVERLAY_POSITIONS = [
  'top-start',
  'top-end',
  'bottom-start',
  'bottom-end',
] as const;

export const META_POSITIONS = ['header', 'footer'] as const;

export const WATCHED_ATTRIBUTES = [
  'role',
  'aria-label',
  'aria-labelledby',
  'data-testid',
];

export const TRACK_KINDS = [
  'subtitles',
  'captions',
  'descriptions',
  'chapters',
  'metadata',
];

/** Renders the list of media tracks. */
export function renderTrackList(
  tracks: Array<Omit<CardMediaTrack, 'src'> & { src?: string | undefined }>,
): TemplateResult[] {
  return tracks.map(
    (track) =>
      html`<track
        src=${track.src!}
        kind=${TRACK_KINDS.includes(track.kind ?? '') ? track.kind! : 'captions'}
        srclang=${ifDefined(track.srclang || undefined)}
        label=${ifDefined(track.label || undefined)}
        ?default=${track.default}
      />`,
  );
}
