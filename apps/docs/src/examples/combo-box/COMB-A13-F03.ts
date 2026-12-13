import { frameworkExample } from '../../lib/combo-framework.js';
import { livePanel } from '../../lib/combo-panels.js';
import { check } from '../../lib/element-example.js';

export default frameworkExample(
  'COMB-A13-F03',
  'Angular Adapter with Forms Integration and Signals',
  'The standalone adapter implements ControlValueAccessor, so formControl and ngModel work, and it accepts signal inputs and outputs. The panel mirrors the form status.',
  {
    reactive: `<war-combo-box-angular [formControl]="country" [options]="countries()"
  (change)="log($event)"></war-combo-box-angular>
<p>{{ country.status }} / {{ country.value }}</p>`,
    'template-driven': `<war-combo-box-angular [(ngModel)]="country" [options]="countries()"
  required></war-combo-box-angular>`,
    zoneless: `bootstrapApplication(App, {
  providers: [provideZonelessChangeDetection()],
});`,
  },
  {
    controls: [check('disabled', 'Disable the control', false)],
    setup: (box, values) => {
      box.disabled = values.disabled === true;
      box.required = true;
    },
    panel: (doc, box) =>
      livePanel(doc, box, ['war-change', 'war-state-change'], (b) => ({
        status: b.checkValidity() ? 'VALID' : 'INVALID',
        disabled: b.disabled,
        value: b.selectedValue,
        dirty: b.dirty,
        touched: b.touched,
      })),
  },
);
