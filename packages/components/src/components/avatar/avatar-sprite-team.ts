import { enumOr } from '../../base/variants.js';
import { isSafeImageSource } from './avatar-image-safety.js';
import { getInitials } from './avatar-name-initials.js';

/* ------------------------------------------------------------------ */
/* Sprite sheets (AVAT-A04-F11)                                        */
/* ------------------------------------------------------------------ */

/** A sheet of equally sized tiles, read row by row. Layout is data. */
export interface WarAvatarSprite {
  src: string;
  columns: number;
  rows: number;
}


export interface ResolvedSprite {
  src: string;
  columns: number;
  rows: number;
  column: number;
  row: number;
}


const MAX_SPRITE_TILES = 100;


/**
 * Position of tile `index` in `sprite`, or `undefined` when the sheet is
 * missing or malformed, or the index is not an integer inside the sheet.
 */
export function resolveSprite(sprite: unknown, index: unknown): ResolvedSprite | undefined {
  if (sprite === null || typeof sprite !== 'object') return undefined;
  const { src, columns, rows } = sprite as Partial<WarAvatarSprite>;
  if (typeof src !== 'string' || !src.trim()) return undefined;
  if (
    !Number.isInteger(columns) ||
    !Number.isInteger(rows) ||
    (columns as number) < 1 ||
    (rows as number) < 1 ||
    (columns as number) > MAX_SPRITE_TILES ||
    (rows as number) > MAX_SPRITE_TILES
  ) {
    return undefined;
  }
  const count = (columns as number) * (rows as number);
  const position = typeof index === 'number' ? index : Number.NaN;
  if (!Number.isInteger(position) || position < 0 || position >= count) return undefined;
  return {
    src: src.trim(),
    columns: columns as number,
    rows: rows as number,
    column: position % (columns as number),
    row: Math.floor(position / (columns as number)),
  };
}


/* ------------------------------------------------------------------ */
/* Account kinds (AVAT-A04-F04)                                        */
/* ------------------------------------------------------------------ */

export const AVATAR_KINDS = ['person', 'bot', 'system'] as const;

export type WarAvatarKind = (typeof AVATAR_KINDS)[number];


/** Valid kind; unknown values fall back to `person`. */
export function resolveKind(value: unknown): WarAvatarKind {
  return enumOr(value, AVATAR_KINDS, 'person');
}


/* ------------------------------------------------------------------ */
/* Team members (AVAT-A04-F05)                                         */
/* ------------------------------------------------------------------ */

export interface WarAvatarMember {
  name?: string;
  src?: string;
}


export interface TeamTile {
  src?: string;
  /** Single-letter fallback, or `+N` for the overflow tile. */
  text: string;
  overflow: boolean;
  name: string;
}


export const MAX_TEAM_TILES = 4;


/**
 * Tiles of a team avatar: up to four. With more than four members the fourth
 * tile shows `+N`. Entries that are not objects or have neither name nor
 * picture are dropped; unsafe picture URLs are ignored (the initial shows).
 */
export function computeTeamTiles(members: unknown): TeamTile[] {
  if (!Array.isArray(members)) return [];
  const valid: TeamTile[] = [];
  for (const entry of members) {
    if (entry === null || typeof entry !== 'object') continue;
    const { name, src } = entry as WarAvatarMember;
    const label = typeof name === 'string' ? name.trim() : '';
    const safe = isSafeImageSource(src) ? src.trim() : undefined;
    if (!label && !safe) continue;
    valid.push({
      src: safe,
      text: getInitials(label, 1),
      overflow: false,
      name: label,
    });
  }
  if (valid.length <= MAX_TEAM_TILES) return valid;
  const shown = valid.slice(0, MAX_TEAM_TILES - 1);
  shown.push({
    text: `+${valid.length - shown.length}`,
    overflow: true,
    name: '',
  });
  return shown;
}
