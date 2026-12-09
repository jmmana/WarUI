import { advance, progressFeatures } from './progress-bar-features.js';

export const progressA02 = progressFeatures('A02', {
  F01: {
    title: 'Buffer and secondary value',
    text: 'A lighter bar shows what is buffered.',
    props: { value: 30, buffer: 70 },
    actions: [advance],
  },
  F02: {
    title: 'Stacked segments',
    text: 'Several quantities share one track.',
    props: {
      segments: [
        { value: 35, label: 'Video' },
        { value: 25, label: 'Audio' },
        { value: 15, label: 'Other' },
      ],
    },
  },
  F03: {
    title: 'Multiple tasks in one bar',
    text: 'Each task adds its own share.',
    props: {
      segments: [
        { value: 40, label: 'Build' },
        { value: 20, label: 'Test' },
      ],
      legend: true,
    },
    actions: [
      [
        'Add task',
        (el) =>
          (el.segments = [...el.segments, { value: 10, label: 'Deploy' }]),
      ],
    ],
  },
  F04: {
    title: 'Thresholds and zones',
    text: 'The zone holding the value colours the fill.',
    props: {
      value: 40,
      'show-value': true,
      zones: [
        { from: 0, color: 'success', label: 'Normal' },
        { from: 70, color: 'warning', label: 'High' },
        { from: 90, color: 'danger', label: 'Critical' },
      ],
    },
    actions: [advance],
  },
  F05: {
    title: 'Markers and milestones',
    text: 'Named points sit on the track.',
    props: {
      value: 40,
      markers: [
        { value: 25, label: 'Draft' },
        { value: 75, label: 'Review' },
      ],
    },
    actions: [advance],
  },
  F06: {
    title: 'Target and limit lines',
    text: 'Lines show the goal and the ceiling.',
    props: { value: 55, target: 70, limit: 90 },
    actions: [advance],
  },
  F07: {
    title: 'Range selection bars',
    text: 'Click or use arrows and Shift+arrows to move the range.',
    props: { 'range-start': 20, 'range-end': 60, interactive: true },
  },
  F08: {
    title: 'Comparison and delta bars',
    text: 'The change since a previous value is written.',
    props: { value: 68, previous: 52, 'show-value': true },
    actions: [advance],
  },
  F09: {
    title: 'Gauge and meter semantics',
    text: 'A level is exposed with the meter role.',
    props: {
      value: 72,
      semantics: 'meter',
      label: 'Disk usage',
      shape: 'semicircle',
    },
  },
  F10: {
    title: 'Animated segment transitions',
    text: 'Segments glide to their new size.',
    props: {
      segments: [
        { value: 35, label: 'Video' },
        { value: 25, label: 'Audio' },
        { value: 15, label: 'Other' },
      ],
    },
    actions: [['Shuffle', (el) => (el.segments = [...el.segments].reverse())]],
  },
  F11: {
    title: 'Hover details for parts',
    text: 'Hover or focus a part to read it.',
    props: {
      segments: [
        { value: 45, label: 'Photos', description: '1,204 files' },
        { value: 20, label: 'Apps', description: '36 installed' },
      ],
    },
  },
  F12: {
    title: 'Legend for segments',
    text: 'A legend names every colour.',
    props: {
      segments: [
        { value: 35, label: 'Video' },
        { value: 25, label: 'Audio' },
        { value: 15, label: 'Other' },
      ],
      legend: true,
    },
  },
});
