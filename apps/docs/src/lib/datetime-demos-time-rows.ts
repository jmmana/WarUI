import type { Feature } from './datetime-feature.js';

/** The time views, columns, surfaces and templates of the time entry. */
const time = {
  mode: 'time',
  valueType: 'plain-time',
  format: 'HH:mm',
  hourCycle: 'h23',
  defaultValue: '10:00',
};

export const timeRowDemos: Record<string, Feature> = {
  'DATE-A06-F07': {
    title: 'Spin button time view',
    behaviour: 'Hours and minutes are spin buttons. Arrows, Home and End change them, and steps pass over disabled times.',
    props: { ...time, timeView: 'spin', minuteStep: 5 },
    controls: [{ name: 'wrapAround', label: 'Wrap around', type: 'checkbox', default: true }],
  },
  'DATE-A06-F09': {
    title: 'Analog clock face',
    behaviour: 'Pick the hour on the face, then the minutes. war-clock-view-change says which part is shown.',
    props: { ...time, timeView: 'clock' },
  },
  'DATE-A06-F10': {
    title: '24-hour clock with an inner ring',
    behaviour: 'The hours 13 to 00 sit on an inner ring of the same face.',
    props: { ...time, timeView: 'clock', innerRingPosition: 'inner' },
  },
  'DATE-A06-F17': {
    title: 'Looping and snapping columns',
    behaviour: 'The columns turn from the last value to the first and stop with a value in the middle.',
    props: { ...time, timeView: 'columns', loopColumns: true, snapScroll: true },
    controls: [{ name: 'snapSelects', label: 'Snap selects', type: 'checkbox', default: false }],
  },
  'DATE-A06-F20': {
    title: 'Local digits and right to left',
    behaviour: 'Times are shown and typed in the digits of the numbering system, and the layout runs right to left.',
    props: { ...time, locale: 'ar-EG', numberingSystem: 'arab', dir: 'rtl' },
  },
  'DATE-A06-F21': {
    title: 'Bottom sheet and native field',
    behaviour: 'mobileMode chooses the sheet, the popup or the field of the browser. Auto follows the width.',
    props: { ...time, display: 'popup', mobileMode: 'sheet', timeView: 'columns' },
    controls: [{ name: 'useNativeInput', label: 'Field of the browser', type: 'checkbox', default: false }],
  },
  'DATE-A06-F22': {
    title: 'Cell and slot templates',
    behaviour: 'A template draws each hour, and a description is added to its accessible name.',
    props: {
      ...time,
      timeView: 'columns',
      timeCellTemplate: ({ value, unit }: { value: number; unit: string }) =>
        unit === 'hour' && value === 12 ? 'noon' : undefined,
      getOptionDescription: ({ value }: { value: string }) => (value === '12' ? 'lunch' : undefined),
    },
  },
};
