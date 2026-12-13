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

export const rangeDemos14: Record<string, Feature> = {
  'DATE-A11-F08': {
    title: 'Initial focus placement on open',
    behaviour:
      'initialFocus picks the day that receives focus when the panel opens; focusOnOpen=false leaves focus on the anchor.',
    props: range({
      initialFocus: 'selection-start',
      focusOnOpen: true,
      rangeValue: { start: '2024-03-04', end: '2024-03-10' },
    }),
  },
  'DATE-A11-F13': {
    title: 'Offset and pointer arrow',
    behaviour:
      'popupOffset and crossOffset set the gap and alignment; showArrow adds an arrow that follows the anchor.',
    props: range({
      popupOffset: 8,
      crossOffset: 0,
      showArrow: true,
      placement: 'bottom-start',
    }),
  },
  'DATE-A11-F14': {
    title: 'Portal / teleport target',
    behaviour:
      'The panel renders in the top layer so clipping ancestors cannot cut it; disablePortal keeps it in flow.',
    props: range({ disablePortal: false }),
  },
  'DATE-A11-F19': {
    title: 'Resize and reflow handling',
    behaviour:
      'The panel follows the anchor on resize and scroll; repositionOnResize=false stops that and reposition() updates it on demand.',
    props: range({ repositionOnResize: true }),
  },
  'DATE-A11-F20': {
    title: 'Transformed, sticky and fixed ancestor support',
    behaviour:
      'positionStrategy chooses fixed or absolute positioning for anchors inside transformed or sticky ancestors.',
    props: range({ positionStrategy: 'fixed' }),
  },
  'DATE-A11-F21': {
    title: 'Overlay stacking and nested layer dismissal',
    behaviour:
      'layerZIndex sets the panel stacking order; Escape and outside clicks close only the topmost layer.',
    props: range({ layerZIndex: 1200 }),
  },
  'DATE-A11-F24': {
    title: 'Discard confirmation for pending changes',
    behaviour:
      'In confirm commit mode, an accidental outside click or blur asks before discarding the pending range.',
    props: range({ commitMode: 'confirm', confirmDiscard: true }),
  },
  'DATE-A11-F26': {
    title: 'Panel mount strategy and lazy rendering',
    behaviour:
      'mountStrategy lazy, eager or keep-mounted controls when the panel DOM exists.',
    props: range({ mountStrategy: 'keep-mounted' }),
  },
};
