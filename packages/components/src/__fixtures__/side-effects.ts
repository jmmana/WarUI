/**
 * The `sideEffects` list of package.json: only files that register elements or
 * features. A barrel here would make one import pull the whole library.
 */
export const EXPECTED_SIDE_EFFECTS = [
  './dist/index.js',
  './dist/components/**/war-*.js',
  './dist/components/**/full.js',
  './dist/components/icon/icons/*.js',
  './dist/components/avatar/avatar-group-leaf.js',
  './dist/components/color-picker/formats.js',
  './dist/components/color-picker/swatch-import.js',
  './dist/components/chat/extras/*.js',
  './dist/components/gauge/gauge-*.js',
  './dist/ssr.js',
  './dist/autocomplete.js',
  './dist/components/autocomplete/autocomplete-feature-*.js',
  './dist/features/*.js',
  './dist/locales/*.js',
  './dist/components/*/locales/*.js',
];

/** Matches the entries of the list above, and no barrel. */
export const REGISTERING_FILES =
  /\/(?:war-[^/]*|index|ssr|full|avatar-group-leaf|color-picker\/(?:formats|swatch-import)|gauge-\*|autocomplete(?:-feature-[^/]*)?|(?:features|locales|chat\/extras|icon\/icons)\/[^/]*)\.js$/;
