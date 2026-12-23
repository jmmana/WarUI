import { ChangeDetectorRef, Component, inject, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
  type AbstractControl,
} from '@angular/forms';
import { WarMultiSelect, provideWarFormValidators } from '@warlockcode/warui-angular';

type UpdateOn = 'change' | 'blur' | 'submit';

/** What the panels print about a control. */
function describeControl(control: AbstractControl): string {
  const { value, status, errors, touched, dirty } = control;
  return JSON.stringify({ value, status, errors, touched, dirty });
}

@Component({
  selector: 'warui-forms-sample',
  imports: [FormsModule, ReactiveFormsModule, WarMultiSelect],
  providers: [provideWarFormValidators()],
  template: `
    <h2>Reactive form</h2>
    <label>Update on
      <select aria-label="Update on" (change)="rebuild($any($event.target).value)">
        <option>change</option><option>blur</option><option>submit</option>
      </select>
    </label>
    <form [formGroup]="group">
      <war-multi-select-angular formControlName="tags" label="Tags" [options]="options"></war-multi-select-angular>
      <button type="submit">Submit</button>
      <button type="button" (click)="toggle()">Disable or enable</button>
      <button type="button" (click)="tags.patchValue(['Peru'])">Patch value</button>
      <button type="button" (click)="group.reset()">Reset</button>
    </form>
    <output aria-label="Reactive state">{{ describe(tags) }}</output>

    <h2>Template form</h2>
    <form #template="ngForm">
      <war-multi-select-angular
        name="selected" label="Selected" [options]="options" [required]="isRequired"
        [minSelected]="2" [(ngModel)]="selected" #ref="ngModel"></war-multi-select-angular>
      <button type="button" (click)="isRequired = !isRequired">Toggle required</button>
      <button type="button" (click)="template.resetForm()">Reset form</button>
    </form>
    <output aria-label="Template state">{{ describe(ref.control) }} form {{ template.valid ? 'valid' : 'invalid' }}</output>

    <h2>Standalone, loaded later</h2>
    <war-multi-select-angular
      label="Later" [options]="options" [ngModel]="later()" (ngModelChange)="later.set($event)"
      [ngModelOptions]="{ standalone: true }"></war-multi-select-angular>
    <output aria-label="Later model">{{ later().join(', ') }}</output>
  `,
})
export class FormsSample {
  private readonly changes = inject(ChangeDetectorRef);
  protected readonly options = ['Chile', 'Peru', 'Japan'];
  protected readonly describe = describeControl;
  protected readonly later = signal<string[]>([]);
  protected selected: string[] = [];
  protected isRequired = true;
  protected group = this.build('change');

  constructor() {
    setTimeout(() => this.later.set(['Japan']), 300);
  }

  protected get tags(): FormControl<readonly unknown[]> {
    return this.group.controls.tags;
  }

  protected rebuild(updateOn: UpdateOn): void {
    this.group = this.build(updateOn);
  }

  protected toggle(): void {
    if (this.tags.disabled) this.tags.enable();
    else this.tags.disable();
  }

  private build(updateOn: UpdateOn) {
    const tags = new FormControl<readonly unknown[]>([], {
      nonNullable: true,
      validators: Validators.required,
      updateOn,
    });
    // The status also changes on its own, when the element finishes a check.
    tags.events.subscribe(() => this.changes.markForCheck());
    return new FormGroup({ tags });
  }
}
