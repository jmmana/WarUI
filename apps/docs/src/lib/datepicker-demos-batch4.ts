import type { Feature } from './datetime-feature.js';

const base = {
  defaultValue: '2024-03-15',
  viewDate: 1710460800000,
  today: 1710460800000,
  announce: true,
};
const range = {
  ...base,
  selection: 'range',
  defaultValue: undefined,
};

export const batch4Demos: Record<string, Feature> = {
  'DATE-A16-F14': {
    title: 'Range selection state announcements',
    behaviour:
      'Pick a start and an end day: the live region announces the chosen range.',
    props: range,
  },
  'DATE-A16-F15': {
    title: 'Visible focus indicators',
    behaviour:
      'Tab into the grid: the focus ring is 4px wide with a 3px offset, set with focusRingWidth and focusRingOffset.',
    props: { ...base, focusRingWidth: 4, focusRingOffset: 3 },
  },
  'DATE-A16-F16': {
    title: 'Non-colour state indication and high contrast',
    behaviour:
      'highContrast marks the selected day with outline and underline, today with a dashed border, disabled days struck through.',
    props: { ...base, highContrast: true, disabledWeekdays: [0] },
  },
  'DATE-A16-F17': {
    title: 'Forced-colors mode support',
    behaviour:
      'Under forced-colors the selected and today days use the system Highlight colours; highContrast adds shape cues on top.',
    props: { ...base, highContrast: true },
  },
  'DATE-A16-F21': {
    title: 'Target size and dragging alternatives',
    behaviour:
      'Comfortable density keeps day targets large; drag-to-select is optional, the two-click path always works.',
    props: { ...range, density: 'comfortable', dragSelect: false },
  },
  'DATE-A16-F23': {
    title: 'Typed input assistance and format feedback',
    behaviour:
      'Type a date: the parse preview shows how it will be read, and the placeholder shows the format.',
    props: {
      ...base,
      defaultValue: undefined,
      parsePreview: true,
      placeholder: 'auto',
      display: 'popup',
      showInput: true,
    },
  },
  'DATE-A16-F26': {
    title: 'Zoom, reflow and text spacing resilience',
    behaviour:
      'Below the mobile breakpoint the popup becomes a full-width sheet so the layout reflows at high zoom.',
    props: {
      ...base,
      display: 'popup',
      mobileBreakpoint: 99999,
      mobilePresentation: 'fullscreen',
    },
    setup: (h) => h.button('Open', () => h.el.show()),
  },
  'DATE-A16-F27': {
    title: 'Mobile screen reader and touch behaviour',
    behaviour:
      'On a small screen the picker opens as a dialog sheet and closes on select, returning focus to the field.',
    props: {
      ...base,
      display: 'popup',
      mobileBreakpoint: 99999,
      closeOnSelect: true,
    },
    setup: (h) => h.button('Open', () => h.el.show()),
  },
};
