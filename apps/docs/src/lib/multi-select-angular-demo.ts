// Imports the built Angular package, so the fast docs tests do not load it.
import { cleanupOnRemoval } from './empty-state-framework-example.js';
import type { FormDemo } from './multi-select-form-example.js';

const options = ['Angular', 'Forms', 'Signals', 'Testing'];

async function load() {
  await import('@warlockcode/warui/components/multi-select/war-multi-select');
  await import('@angular/compiler');
  const [{ WarMultiSelect }, core, forms, { createApplication }] = await Promise.all([
    import('@warlockcode/warui-angular'),
    import('@angular/core'),
    import('@angular/forms'),
    import('@angular/platform-browser'),
  ]);
  return { WarMultiSelect, core, forms, createApplication };
}

/** Starts one component under `selector` and returns how to stop it. */
async function start(
  host: HTMLElement,
  selector: string,
  type: new () => unknown,
  { core, createApplication }: Awaited<ReturnType<typeof load>>,
): Promise<() => void> {
  const element = host.ownerDocument.createElement(selector);
  host.replaceChildren(element);
  const app = await createApplication({ providers: [core.provideZonelessChangeDetection()] });
  app.bootstrap(type, element);
  return () => app.destroy();
}

/** A FormGroup with one required control, live status beside it (MULT-A15-F22). */
export async function mountReactiveForms({ doc, form, select, button, show }: FormDemo): Promise<void> {
  const ng = await load();
  const { core, forms } = ng;
  const host = doc.createElement('div');
  form.replaceWith(host);
  let group = makeGroup('change');
  let report = () => {};
  function makeGroup(updateOn: 'change' | 'blur' | 'submit') {
    return new forms.FormGroup({
      tags: new forms.FormControl<string[]>([], { validators: forms.Validators.required, updateOn }),
      // A second control shows that a disabled one leaves `value` but stays in `getRawValue()`.
      owner: new forms.FormControl('Ana'),
    });
  }
  class Demo {
    readonly group = group;
    readonly options = options;
    constructor() {
      report = () => {
        const tags = group.controls.tags;
        show({
          status: tags.status,
          errors: tags.errors && Object.keys(tags.errors),
          touched: tags.touched,
          dirty: tags.dirty,
          value: group.value,
          rawValue: group.getRawValue(),
        });
      };
      group.events.subscribe(() => report());
      report();
    }
  }
  core.Component({
    selector: 'multi-select-reactive-demo',
    standalone: true,
    imports: [forms.ReactiveFormsModule, ng.WarMultiSelect],
    template: `<form [formGroup]="group">
      <war-multi-select-angular formControlName="tags" label="Tags" [options]="options" />
      <button type="submit">Submit</button>
    </form>`,
  })(Demo);
  let stop = await start(host, 'multi-select-reactive-demo', Demo, ng);
  button('disable()', () => group.controls.tags.disable());
  button('enable()', () => group.controls.tags.enable());
  button('patchValue', () => group.patchValue({ tags: ['Forms'] }));
  button('reset', () => group.reset({ tags: [] }));
  select('updateOn', ['change', 'blur', 'submit'], (v) => {
    stop();
    group = makeGroup(v as 'change' | 'blur' | 'submit');
    void start(host, 'multi-select-reactive-demo', Demo, ng).then((next) => (stop = next));
  });
  cleanupOnRemoval(host, () => stop());
}

/** `[(ngModel)]` with `required` in a template-driven form (MULT-A15-F23). */
export async function mountTemplateForms({ doc, form, checkbox, button, show }: FormDemo): Promise<void> {
  const ng = await load();
  const { core, forms } = ng;
  const host = doc.createElement('div');
  form.replaceWith(host);
  const required = core.signal(true);
  const selected = core.signal<string[]>([]);
  class Demo {
    readonly options = options;
    readonly required = required;
    readonly selected = selected;
    readonly report = (model: { errors: object | null }, owner: { valid: boolean | null }) => {
      // The form updates after this turn, so it is read then.
      queueMicrotask(() =>
        show({
          selected: selected(),
          errors: model.errors && Object.keys(model.errors),
          formValid: owner.valid,
        }),
      );
      return '';
    };
  }
  core.Component({
    selector: 'multi-select-template-demo',
    standalone: true,
    imports: [forms.FormsModule, ng.WarMultiSelect],
    template: `<form #owner="ngForm">
      <war-multi-select-angular name="tags" label="Tags" [options]="options" [required]="required()"
        [ngModel]="selected()" (ngModelChange)="selected.set($event)" #model="ngModel" />
      {{ report(model, owner) }}
      <output aria-label="Angular validity">errors {{ model.errors ? 'yes' : 'none' }}, form
        {{ owner.valid ? 'valid' : 'invalid' }}</output>
    </form>`,
  })(Demo);
  const stop = await start(host, 'multi-select-template-demo', Demo, ng);
  checkbox('required', true, (on) => required.set(on));
  button('model reset', () => selected.set([]));
  cleanupOnRemoval(host, stop);
}

const imports = `import '@warlockcode/warui/components/multi-select/war-multi-select';
import { WarMultiSelect } from '@warlockcode/warui-angular';`;

export const reactiveSource = `${imports}

group = new FormGroup({ tags: new FormControl<string[]>([], Validators.required) });

<form [formGroup]="group">
  <war-multi-select-angular formControlName="tags" [options]="options" />
</form>`;

export const templateSource = `${imports}

<form #owner="ngForm">
  <war-multi-select-angular name="tags" [options]="options" required
    [(ngModel)]="selected" #model="ngModel" />
</form>`;
