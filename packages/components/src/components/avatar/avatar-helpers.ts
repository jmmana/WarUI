export type { WarAvatarNameRules } from './avatar-name-initials.js';
export { getInitials, DEFAULT_NAME_PARTICLES, DEFAULT_NAME_PREFIXES, FAMILY_NAME_FIRST_LOCALES, getLocaleLanguage, isFamilyNameFirst, getInitialsWithRules, parseInitials } from './avatar-name-initials.js';
export type { AvatarColor } from './avatar-color-palette.js';
export { DEFAULT_AVATAR_PALETTE, computeNameHash, getColorFromName, getColorFromName as colorFromName } from './avatar-color-palette.js';
export type { WarAvatarResolver, WarAvatarReferrerPolicy, WarAvatarCrossOrigin } from './avatar-image-safety.js';
export { parseFocalPoint, isSafeImageSource, parseSrcsetUrls, isSafeSrcset, FAILURE_TTL_MS, setFailure, hasRecentFailure, applyFailureReset, applyAllFailuresReset, RESOLVER_TTL_MS, resolveCached, applyResolvedReset, REFERRER_POLICIES, CROSS_ORIGINS, DEFAULT_REFERRER_POLICY, resolveReferrerPolicy, resolveCrossOrigin } from './avatar-image-safety.js';
export type { WarAvatarSprite, ResolvedSprite, WarAvatarKind, WarAvatarMember, TeamTile } from './avatar-sprite-team.js';
export { resolveSprite, AVATAR_KINDS, resolveKind, MAX_TEAM_TILES, computeTeamTiles } from './avatar-sprite-team.js';

// Names published in 2.0.0.
export { getLocaleLanguage as localeLanguage, parseInitials as normalizeInitials } from './avatar-name-initials.js';
export { computeNameHash as hashName } from './avatar-color-palette.js';
export { parseSrcsetUrls as srcsetUrls, setFailure as recordFailure, applyFailureReset as clearFailure, applyAllFailuresReset as clearAllFailures, applyResolvedReset as clearResolved } from './avatar-image-safety.js';
export { computeTeamTiles as teamTiles } from './avatar-sprite-team.js';
