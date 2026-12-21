export type { WarAvatarNameRules } from './avatar-name-initials.js';
export { getInitials, DEFAULT_NAME_PARTICLES, DEFAULT_NAME_PREFIXES, FAMILY_NAME_FIRST_LOCALES, localeLanguage, isFamilyNameFirst, getInitialsWithRules, normalizeInitials } from './avatar-name-initials.js';
export type { AvatarColor } from './avatar-color-palette.js';
export { DEFAULT_AVATAR_PALETTE, hashName, colorFromName } from './avatar-color-palette.js';
export type { WarAvatarResolver, WarAvatarReferrerPolicy, WarAvatarCrossOrigin } from './avatar-image-safety.js';
export { parseFocalPoint, isSafeImageSource, srcsetUrls, isSafeSrcset, FAILURE_TTL_MS, recordFailure, hasRecentFailure, clearFailure, clearAllFailures, RESOLVER_TTL_MS, resolveCached, clearResolved, REFERRER_POLICIES, CROSS_ORIGINS, DEFAULT_REFERRER_POLICY, resolveReferrerPolicy, resolveCrossOrigin } from './avatar-image-safety.js';
export type { WarAvatarSprite, ResolvedSprite, WarAvatarKind, WarAvatarMember, TeamTile } from './avatar-sprite-team.js';
export { resolveSprite, AVATAR_KINDS, resolveKind, MAX_TEAM_TILES, teamTiles } from './avatar-sprite-team.js';
