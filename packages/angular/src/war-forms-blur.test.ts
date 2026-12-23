import '@angular/compiler';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import { afterEach, beforeAll, expect, test, vi } from 'vitest';
import '@warlockcode/warui/components/multi-select/war-multi-select';

import { WarMultiSelect } from '@warui/angular-test-generated/WarMultiSelect.js';

type MultiSelect = HTMLElement & {
  options: unknown[];
  value: unknown[];
  updateComplete: Promise<unknown>;
  select(value: unknown): boolean;
};

class OnBlur {
  readonly control = new FormControl<readonly unknown[]>([], { nonNullable: true, updateOn: 'blur' });
}

Component({
  standalone: true,
  imports: [ReactiveFormsModule, WarMultiSelect],
  template: `<war-multi-select-angular [formControl]="control"></war-multi-select-angular>`,
})(OnBlur);

class Standalone {
  readonly model = signal<readonly unknown[]>([]);
}

Component({
  standalone: true,
  imports: [FormsModule, WarMultiSelect],
  template: `<form>
    <war-multi-select-angular [ngModel]="model()" (ngModelChange)="model.set($event)" [ngModelOptions]="{ standalone: true }"></war-multi-select-angular>
  </form>`,
})(Standalone);

beforeAll(() => {
  TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
});
afterEach(() => TestBed.resetTestingModule());

async function render<T>(host: new () => T) {
  const fixture = TestBed.createComponent(host);
  fixture.detectChanges();
  await fixture.whenStable();
  const element = (fixture.nativeElement as HTMLElement).querySelector<MultiSelect>('war-multi-select')!;
  element.options = ['a', 'b'];
  await element.updateComplete;
  return { fixture, element, host: fixture.componentInstance };
}

const blur = (element: HTMLElement) =>
  element.dispatchEvent(new FocusEvent('focusout', { bubbles: true, composed: true }));

test('F22: the control is touched on blur, not before', async () => {
  const { element, host } = await render(OnBlur);
  element.select('a');
  await element.updateComplete;
  expect(host.control.touched).toBe(false);
  blur(element);
  expect(host.control.touched).toBe(true);
});

test("F22: updateOn 'blur' holds the value until the element loses focus", async () => {
  const { element, host } = await render(OnBlur);
  element.select('a');
  await element.updateComplete;
  expect(host.control.value).toEqual([]);
  blur(element);
  expect(host.control.value).toEqual(['a']);
});

test('F23: a standalone ngModel stays in step both ways', async () => {
  const { element, fixture, host } = await render(Standalone);
  element.select('a');
  await vi.waitFor(() => expect(host.model()).toEqual(['a']));
  host.model.set(['b']);
  fixture.detectChanges();
  await vi.waitFor(() => expect(element.value).toEqual(['b']));
});

test('F23: a model that arrives later reaches the element', async () => {
  const { element, fixture, host } = await render(Standalone);
  await new Promise((resolve) => setTimeout(resolve, 20));
  host.model.set(['b']);
  fixture.detectChanges();
  await vi.waitFor(() => expect(element.value).toEqual(['b']));
});
