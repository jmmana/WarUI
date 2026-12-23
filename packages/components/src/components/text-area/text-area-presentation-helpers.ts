export type {
  WarTextAreaSize,
  WarTextAreaDensity,
  WarTextAreaVariant,
  WarTextAreaScrollbar,
  WarTextAreaToolbarPosition,
  WarTextAreaToolbarAction,
  WarTextAreaToolbarItem,
  WarTextAreaToolbarConfig,
  WarTextAreaHighlightToken,
  WarTextAreaHighlightDecoration,
  WarTextAreaHighlightRule,
  WarTextAreaSyntaxSpan,
  WarTextAreaHighlightFn,
  WarTextAreaHighlightInput,
  WarTextAreaSyntaxSegment,
  WarTextAreaGutterMarker,
  WarTextAreaGutterLine,
  WarTextAreaSendOnEnter,
  WarTextAreaAttachment,
} from './text-area-presentation-types.js';
export {
  resolveSize as normalizeSize,
  resolveDensity as normalizeDensity,
  resolveVariant as normalizeVariant,
  resolveScrollbar as normalizeScrollbar,
  resolveToolbarPosition as normalizeToolbarPosition,
  resolveToolbarItems,
} from './text-area-presentation-normalize.js';
export {
  getSyntaxHighlightSpans as collectSyntaxHighlightSpans,
  createSyntaxHighlightSegments as buildSyntaxHighlightSegments,
  computeGutterLines,
} from './text-area-presentation-syntax.js';
export {
  resolveSendOnEnter,
  getMatchesSendKey as matchesSendKey,
} from './text-area-presentation-send-keys.js';
