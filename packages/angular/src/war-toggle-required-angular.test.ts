import '@angular/compiler';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import { afterEach, beforeAll, expect, test, vi } from 'vitest';
import '@warlockcode/warui/components/checkbox/war-checkbox';
import '@warlockcode/warui/components/switch/war-switch';
import '@warlockcode/warui/components/tri-state-checkbox/war-tri-state-checkbox';
import { provideWarFormValidators } from '@warui/angular-test-entry';
import { WarCheckbox } from '@warui/angular-test-generated/WarCheckbox.js';
import { WarSwitch } from '@warui/angular-test-generated/WarSwitch.js';
import { WarTriStateCheckbox } from '@warui/angular-test-generated/WarTriStateCheckbox.js';

const CASES = [
  { tag: 'war-checkbox', wrapper: WarCheckbox, on: true, off: false },
  { tag: 'war-switch', wrapper: WarSwitch, on: true, off: false },
  { tag: 'war-tri-state-checkbox', wrapper: WarTriStateCheckbox, on: 'checked', off: 'unchecked' },
] as const;
type Case = (typeof CASES)[number];

beforeAll(() => {
  TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
});
afterEach(() => TestBed.resetTestingModule());

/** Mounts one wrapper with `[required]`, without turning the element validators on. */
async function setup({ tag, wrapper, off }: Case, attributes = '', providers: unknown[] = []) {
  class Host {
    readonly control = new FormControl<unknown>(off);
    readonly required = signal(true);
  }
  Component({
    standalone: true,
    imports: [ReactiveFormsModule, wrapper],
    template: `<${tag}-angular [required]="required()" ${attributes} [formControl]="control"></${tag}-angular>`,
  })(Host);
  TestBed.configureTestingModule({ providers: providers as never[] });
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  await fixture.whenStable();
  return { fixture, host: fixture.componentInstance, control: fixture.componentInstance.control };
}

test.each(CASES)('$tag: [required] makes a control that is off invalid', async (entry) => {
  const { control } = await setup(entry);
  expect(control.errors).toEqual({ required: true });
  control.setValue(entry.on);
  expect(control.errors).toBeNull();
  control.reset();
  expect(control.errors).toEqual({ required: true });
});

test.each(CASES)('$tag: required follows the input both ways', async (entry) => {
  const { control, host, fixture } = await setup(entry);
  host.required.set(false);
  fixture.detectChanges();
  expect(control.valid).toBe(true);
  host.required.set(true);
  fixture.detectChanges();
  expect(control.errors).toEqual({ required: true });
});

test.each(CASES)('$tag: a disabled control is not validated', async (entry) => {
  const { control } = await setup(entry);
  control.disable();
  expect(control.errors).toBeNull();
});

test.each(CASES)('$tag: the user choosing it makes the control valid', async (entry) => {
  const { control, fixture } = await setup(entry);
  const element = (fixture.nativeElement as HTMLElement).querySelector(entry.tag) as HTMLElement & {
    updateComplete: Promise<unknown>;
  };
  const click = async () => {
    await element.updateComplete;
    // One selector at a time: a list returns the wrapper `base`, which ignores clicks on itself.
    const find = (selector: string) => element.shadowRoot!.querySelector<HTMLElement>(selector);
    (find('[part~="control"]') ?? find('[part~="base"]') ?? find('button'))!.click();
    fixture.detectChanges();
  };
  await click();
  // The tri-state goes through indeterminate, which is not a choice yet.
  if (entry.on === 'checked') {
    expect(control.errors).toEqual({ required: true });
    await click();
  }
  await vi.waitFor(() => expect(control.value).toBe(entry.on));
  expect(control.errors).toBeNull();
});

test('war-tri-state-checkbox: indeterminate passes when the element allows it', async () => {
  const entry = CASES[2];
  const { control } = await setup(entry, '[allowIndeterminateAsValid]="true"');
  control.setValue('indeterminate');
  expect(control.errors).toBeNull();
  control.setValue('unchecked');
  expect(control.errors).toEqual({ required: true });
});

test.each(CASES)('$tag: the element validators add their message to required', async (entry) => {
  const { control } = await setup(entry, '', [provideWarFormValidators()]);
  await vi.waitFor(() => expect(control.errors?.['required']).toBe(true));
  control.setValue(entry.on);
  await vi.waitFor(() => expect(control.errors).toBeNull());
});

test('ngModel with required is invalid while the switch is off', async () => {
  class Host {
    on = false;
  }
  Component({
    standalone: true,
    imports: [FormsModule, WarSwitch],
    template: `<form><war-switch-angular name="terms" required [(ngModel)]="on"></war-switch-angular></form>`,
  })(Host);
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  await vi.waitFor(() => expect(root.querySelector('war-switch-angular')!.classList).toContain('ng-invalid'));
});
