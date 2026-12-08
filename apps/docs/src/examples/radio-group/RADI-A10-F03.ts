import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A10-F03', {
  title: 'Angular integration',
  text: 'The Angular wrapper works with ngModel and a change output.',
  setup({ watch }) {
    watch('war-change');
  },
  code: {
    angular:
      '<war-radio-group-angular label="Plan" [options]="plans" [(ngModel)]="plan" (change)="save($event)" />',
  },
});
