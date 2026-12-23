import '@angular/compiler';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormsModule, NgForm } from '@angular/forms';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import { afterEach, beforeAll, expect, test, vi } from 'vitest';
import '@warlockcode/warui/components/multi-select/war-multi-select';
import { provideWarFormValidators } from '@warui/angular-test-entry';

import { WarMultiSelect } from '@warui/angular-test-generated/WarMultiSelect.js';

class Host {
  selected: unknown[] = [];
}

Component({
  standalone: true,
  imports: [FormsModule, WarMultiSelect],
  template: `<form>
    <war-multi-select-angular name="tags" required [minSelected]="2" [(ngModel)]="selected"></war-multi-select-angular>
  </form>`,
})(Host);

beforeAll(() => {
  TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
});
afterEach(() => TestBed.resetTestingModule());

async function setup() {
  TestBed.configureTestingModule({ providers: [provideWarFormValidators()] });
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  await fixture.whenStable();
  const element = (fixture.nativeElement as HTMLElement).querySelector('war-multi-select') as HTMLElement & {
    options: unknown[];
    value: unknown[];
    required: unknown;
    minSelected: number;
    updateComplete: Promise<unknown>;
    select(value: unknown): boolean;
  };
  element.options = ['a', 'b', 'c'];
  await element.updateComplete;
  const form = fixture.debugElement.children[0]!.injector.get(NgForm);
  return { fixture, element, form, host: fixture.componentInstance };
}

test('F23: required and minSelected reach the element and NgForm', async () => {
  const { element, form, host } = await setup();
  expect(element.minSelected).toBe(2);
  expect(element.required).toBeTruthy();
  await vi.waitFor(() => expect(form.controls['tags']!.errors?.['required']).toBe(true));
  expect(form.valid).toBe(false);
  element.select('a');
  await vi.waitFor(() => expect(form.controls['tags']!.errors?.['war']).toBeTruthy());
  element.select('b');
  await vi.waitFor(() => expect(form.valid).toBe(true));
  expect(host.selected).toEqual(['a', 'b']);
});

test('F23: resetForm() empties the component and keeps NgForm right', async () => {
  const { element, form, fixture } = await setup();
  element.select('a');
  element.select('b');
  await vi.waitFor(() => expect(form.valid).toBe(true));
  form.resetForm();
  fixture.detectChanges();
  await fixture.whenStable();
  await vi.waitFor(() => expect(element.value).toEqual([]));
  await vi.waitFor(() => expect(form.valid).toBe(false));
  expect(form.controls['tags']!.pristine).toBe(true);
  expect(element.hasAttribute('data-invalid')).toBe(false);
});

test('F22: a value written by the form is not reported back as a change', async () => {
  const { element, form, fixture, host } = await setup();
  const control = form.controls['tags']!;
  const written = ['c'];
  host.selected = written;
  fixture.changeDetectorRef.markForCheck();
  fixture.detectChanges();
  await vi.waitFor(() => expect(element.value).toEqual(['c']));
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(control.pristine).toBe(true);
  // ngModelChange did not run, or it would have replaced the array.
  expect(host.selected).toBe(written);
});
