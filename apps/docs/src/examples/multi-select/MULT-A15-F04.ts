import { formExample } from '../../lib/multi-select-form-example.js';

export default formExample({
  id: 'MULT-A15-F04',
  title: 'Minimum and Maximum Selection Count',
  expected:
    'The counter follows every change. block closes the other options at the maximum; flag accepts one more and reports it.',
  markup: [
    ['min-selected', '2'],
    ['max-selected', '4'],
    ['max-behavior', 'block'],
    ['show-counter', true],
  ],
  setup({ form, field, input, select, show }) {
    const features = field('Favourite features', ['Search', 'Export', 'Themes', 'Offline', 'Sync', 'API']);
    features.minSelected = 2;
    features.maxSelected = 4;
    features.maxBehavior = 'block';
    features.showCounter = true;
    features.errorMessages = { min: 'Select at least {n}.', max: 'Select no more than {n}.' };
    features.value = ['Search'];
    features.markAsTouched();
    const report = () => show({ errors: features.errors.map((e) => e.message), validity: features.errors[0]?.key ?? 'valid' });
    input('minSelected', '2', (v) => (features.minSelected = v === '' ? undefined : Number(v)), 'number');
    input('maxSelected', '4', (v) => (features.maxSelected = v === '' ? undefined : Number(v)), 'number');
    select('maxBehavior', ['block', 'flag'], (v) => (features.maxBehavior = v as 'block' | 'flag'));
    features.addEventListener('war-statechange', report);
    form.append(features);
  },
});
