import { check, pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A02-F17',
  title: 'Optional native input on mobile',
  description:
    'On the mobile variant the picker can render the browser native date, time or datetime-local input.',
  expectedBehavior:
    'With useNativeOnMobile on, the date, time and datetime modes render the native input type and committing goes through the same value model. Other modes (month, quarter, year, decade, week) keep the text input and sheet because their native types are not portable.',
  controls: [
    select('mode', 'mode', 'date', [
      'date',
      'time',
      'datetime',
      'month',
      'year',
    ]),
    check('useNativeOnMobile', 'useNativeOnMobile', true),
  ],
  api: [
    {
      kind: 'Property',
      name: 'useNativeOnMobile',
      type: 'boolean',
      description: 'Use native inputs on the mobile variant.',
    },
    {
      kind: 'Property',
      name: 'variant',
      type: "'mobile'",
      description: 'Native input only applies here.',
    },
  ],
  attributes: [
    ['variant', 'mobile'],
    ['use-native-on-mobile', true],
  ],
  props: (v) => ({
    mode: v.mode,
    valueType: 'date',
    variant: 'mobile',
    useNativeOnMobile: v.useNativeOnMobile,
    defaultValue: new Date('2024-05-17T14:30:00Z'),
  }),
});
