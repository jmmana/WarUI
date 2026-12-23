import '@angular/compiler';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import { afterEach, beforeAll, expect, test, vi } from 'vitest';
import '@warlockcode/warui/components/multi-select/war-multi-select';
import { provideWarFormValidators } from '@warui/angular-test-entry';
// The compiled copy, so the token is the one the wrappers use.
import { createWarFormValidity } from '../dist/fixture-tests/war-form-validators.js';

import { WarMultiSelect } from '@warui/angular-test-generated/WarMultiSelect.js';

class Host {
  readonly control = new FormControl<readonly unknown[]>([], { nonNullable: true });
}

Component({
  standalone: true,
  imports: [ReactiveFormsModule, WarMultiSelect],
  template: `<war-multi-select-angular [formControl]="control"></war-multi-select-angular>`,
})(Host);

beforeAll(() => {
  TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
});

afterEach(() => TestBed.resetTestingModule());

/** Renders the host and returns it with its element. */
async function setup(on: boolean) {
  TestBed.configureTestingModule({
    providers: on ? [provideWarFormValidators()] : [],
  });
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  const element = root.querySelector('war-multi-select') as HTMLElement & {
    options: unknown[];
    updateComplete: Promise<unknown>;
    required: boolean;
    asyncValidators: unknown[];
    select(value: unknown): boolean;
  };
  element.options = ['a', 'b'];
  // Set on the element: `[required]` on the wrapper would also add Angular's own validator.
  element.required = true;
  await element.updateComplete;
  // The wrapper looks again whenever the form writes.
  fixture.componentInstance.control.setValue([]);
  fixture.detectChanges();
  return { fixture, element, control: fixture.componentInstance.control };
}

test('adds no error without the provider', async () => {
  const { control, fixture } = await setup(false);
  control.setValue([]);
  fixture.detectChanges();
  await new Promise((r) => setTimeout(r, 20));
  expect(control.errors).toBeNull();
  expect(control.status).toBe('VALID');
});

test('follows values written by the form and chosen by the user', async () => {
  const { control, element, fixture } = await setup(true);
  await vi.waitFor(() => expect(control.errors?.['war']).toBeTruthy());
  control.setValue(['a']);
  fixture.detectChanges();
  await vi.waitFor(() => expect(control.errors).toBeNull());
  control.setValue([]);
  fixture.detectChanges();
  await vi.waitFor(() => expect(control.invalid).toBe(true));
  element.select('b');
  await vi.waitFor(() => expect(control.status).toBe('VALID'));
});

test('is pending during an async check and takes its late answer', async () => {
  const { control, element } = await setup(true);
  let answer: (issue: unknown) => void = () => undefined;
  element.asyncValidators = [
    () => new Promise((resolve) => (answer = resolve)),
  ];
  element.select('a');
  await vi.waitFor(() => expect(control.status).toBe('PENDING'));
  expect(control.errors).toBeNull();
  answer({ key: 'quota', message: 'Full' });
  await vi.waitFor(() => expect(control.errors).toEqual({ war: 'Full' }));
});

test('leaves a disabled control without errors', async () => {
  const { control, fixture } = await setup(true);
  control.disable();
  fixture.detectChanges();
  await new Promise((r) => setTimeout(r, 20));
  expect(control.status).toBe('DISABLED');
  expect(control.errors).toBeNull();
});

test('asks nothing of an element that is not there (server rendering)', () => {
  TestBed.configureTestingModule({ providers: [provideWarFormValidators()] });
  const absent = TestBed.runInInjectionContext(() => createWarFormValidity(() => undefined));
  const bare = TestBed.runInInjectionContext(() =>
    createWarFormValidity(() => document.createElement('war-multi-select-server')),
  );
  for (const validity of [absent, bare]) {
    validity.refresh();
    expect(validity.validate(new FormControl())).toBeNull();
  }
});
