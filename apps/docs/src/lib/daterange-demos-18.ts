import type { Feature } from './datetime-feature.js';

const today = 1710460800000; // 2024-03-15, a Friday
const range = (extra: Record<string, unknown> = {}) => ({
  selection: 'range',
  display: 'popup',
  defaultValue: undefined,
  viewDate: today,
  today,
  ...extra,
});

export const rangeDemos18: Record<string, Feature> = {
  'DATE-A18-F09': {
    title: 'Day State Styling Tokens',
    behaviour:
      'Custom properties style the today ring, weekend, disabled and outside-month days.',
    props: range({ open: true, highlightWeekends: true, min: '2024-03-05' }),
  },
  'DATE-A18-F14': {
    title: 'Utility-Class Styling Recipe on Headless Mode',
    behaviour:
      'unstyled drops the built-in look; classNames and state data attributes let utility classes style it.',
    props: range({ open: true, unstyled: true }),
  },
  'DATE-A18-F15': {
    title: 'Zero-Runtime Static CSS with Cascade Layers',
    behaviour:
      'Styles ship as static CSS in the shadow root; layer-based override files are docs-only.',
    props: range({ open: true }),
  },
  'DATE-A18-F16': {
    title: 'CSP-Safe Styling',
    behaviour:
      'Positioning uses CSSOM, not style attributes; the component needs no unsafe-inline.',
    props: range({ open: true }),
  },
  'DATE-A18-F22': {
    title: 'Nested and Multiple Themes on One Page',
    behaviour:
      'Two pickers on one page can take different token overrides through their own scope.',
    props: range({ open: true, contrast: 'high' }),
  },
  'DATE-A18-F23': {
    title: 'Flash-Free Theme Switching with SSR',
    behaviour:
      'Theme is applied by attribute before first paint; limit: no SSR switch demo.',
    props: range({ open: true, contrast: 'auto' }),
  },
  'DATE-A18-F25': {
    title: 'Docs Theme Builder with Live Preview and Contrast Checks',
    behaviour:
      'Docs tool limit: the demo exposes the tokens a builder would edit.',
    props: range({ open: true }),
  },
  'DATE-A18-F26': {
    title: 'Theme Builder Export, Import and Shareable Links',
    behaviour:
      'Docs tool limit: tokens are plain CSS custom properties that can be copied.',
    props: range({ open: true }),
  },
  'DATE-A18-F27': {
    title: 'Design Token Interchange for Design Tools',
    behaviour:
      'Docs tool limit: tokens use a flat --war-drp-* naming that maps to a tokens file.',
    props: range({ open: true }),
  },
  'DATE-A19-F03': {
    title: 'Container-aware sizing',
    behaviour:
      'The layout follows the width of its container through responsiveBreakpoint.',
    props: range({ open: true, responsiveBreakpoint: 480 }),
  },
  'DATE-A19-F07': {
    title: 'Draggable range endpoint handles',
    behaviour: 'Drag selection plus Shift+Arrow adjust the range endpoints.',
    props: range({
      open: true,
      dragSelect: true,
      shiftExtend: true,
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-14' },
    }),
  },
  'DATE-A19-F09': {
    title: 'Vertical continuous month scroll',
    behaviour: 'Several months are stacked so touch users scroll through them.',
    props: range({ open: true, numberOfMonths: 3 }),
  },
  'DATE-A19-F16': {
    title: 'Virtual keyboard avoidance',
    behaviour:
      'The popup stays within the visual viewport when the keyboard opens (popup collision handling).',
    props: range({ open: true }),
  },
  'DATE-A19-F19': {
    title: 'Scrollable preset chips on mobile',
    behaviour:
      'Presets lay out as a horizontally scrollable row on narrow screens.',
    props: range({
      open: true,
      presetLayout: 'top',
      presets: ['last:7:day', 'last:30:day', 'this:month'],
    }),
  },
  'DATE-A19-F20': {
    title: 'Long-press day details',
    behaviour:
      'createLongPress (exported) fires after a hold and cancels on move; the panel keeps the hover tooltip for details.',
    props: range({ open: true }),
  },
  'DATE-A19-F25': {
    title: 'Zoom and text scaling resilience',
    behaviour:
      'Cells are sized in rem so they grow with text scaling and the layout reflows.',
    props: range({ open: true, touchTargetMode: 'auto' }),
  },
  'DATE-A19-F26': {
    title: 'Opt-in haptic feedback',
    behaviour:
      'With haptics on, completing a range vibrates briefly on supporting devices.',
    props: range({ open: true, haptics: true }),
  },
};
