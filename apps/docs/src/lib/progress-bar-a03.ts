import { advance, progressFeatures } from './progress-bar-features.js';

export const progressA03 = progressFeatures('A03', {
  F01: {
    title: 'Percent and value label',
    text: 'Show the percent or the fraction.',
    props: { value: 42, 'show-value': true },
    actions: [
      ['Fraction', (el) => (el.valueFormat = 'fraction')],
      ['Percent', (el) => (el.valueFormat = 'percent')],
    ],
  },
  F02: {
    title: 'Label formatting and units',
    text: 'Values carry units or a custom formatter.',
    props: {
      value: 6,
      max: 16,
      unit: 'GB',
      'value-format': 'fraction',
      'show-value': true,
    },
    actions: [
      [
        'Custom formatter',
        (el) => (el.formatter = (v, max) => `${max - v} GB free`),
      ],
    ],
  },
  F03: {
    title: 'Title, description and caption',
    text: 'Text around the bar explains it.',
    props: {
      value: 60,
      heading: 'Backup',
      description: 'Nightly copy of your files',
      caption: 'Last run today',
    },
  },
  F04: {
    title: 'Status messages',
    text: 'A live message says what is happening.',
    props: { value: 20, 'status-text': 'Compressing files' },
    actions: [['Next phase', (el) => (el.statusText = 'Uploading archive')]],
  },
  F05: {
    title: 'Time remaining and speed',
    text: 'Estimates come from recent updates.',
    props: { value: 5, 'show-eta': true, unit: 'MB' },
    actions: [advance],
  },
  F06: {
    title: 'Elapsed time and timers',
    text: 'A timer counts while the task runs.',
    props: { value: 30, 'show-elapsed': true },
  },
  F07: {
    title: 'Step names and descriptions',
    text: 'Each step has a name and detail.',
    props: {
      steps: [
        { value: 1, label: 'Plan', description: 'Scope' },
        { value: 1, label: 'Build', description: 'Code' },
        { value: 1, label: 'Ship', description: 'Release' },
      ],
      'current-step': 2,
    },
  },
  F08: {
    title: 'Inline icons and state glyphs',
    text: 'A glyph repeats the state without colour.',
    props: { value: 90, 'show-state-icon': true, 'show-value': true },
    actions: [advance, ['Fail', (el) => el.fail()]],
  },
  F09: {
    title: 'Rich label content',
    text: 'The label slot takes markup.',
    props: { value: 50 },
    setup(element, target) {
      const label = target.ownerDocument.createElement('strong');
      label.slot = 'label';
      label.textContent = 'Annual report.pdf';
      element.append(label);
      element.requestUpdate();
    },
  },
  F10: {
    title: 'Contrast-aware text',
    text: 'Inside text sits on a surface chip, readable on any fill.',
    props: { value: 50, 'text-position': 'inside' },
    actions: [advance],
  },
  F11: {
    title: 'Hidden and visually minimal modes',
    text: 'Only the track is visible; names remain.',
    props: { value: 50, minimal: true, heading: 'Sync', size: 'sm' },
  },
  F12: {
    title: 'Localised text and numerals',
    text: 'Language changes text and digits.',
    props: { value: 42, 'show-value': true, lang: 'ar-EG' },
    actions: [
      ['English', (el) => (el.lang = 'en')],
      ['Arabic', (el) => (el.lang = 'ar-EG')],
    ],
  },
});
