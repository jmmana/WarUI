import '@angular/compiler';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import { afterEach, beforeAll, expect, test } from 'vitest';
import '@warlockcode/warui/components/combo-box/war-combo-box';
import { WarComboBox } from '@warui/angular-test-generated/WarComboBox.js';

class Host {
  readonly control = new FormControl('Lisbon', {
    nonNullable: true,
    validators: [(c) => Validators.required(c)],
  });
  readonly options = signal(['Lisbon', 'Oslo', 'Lima']);
}

Component({
  standalone: true,
  imports: [ReactiveFormsModule, WarComboBox],
  template: `<war-combo-box-angular
    [formControl]="control"
    [options]="options()"
  ></war-combo-box-angular>`,
})(Host);

beforeAll(() => {
  TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
});
afterEach(() => TestBed.resetTestingModule());

test('COMB-A13-F03 / COMB-A08-F18 reactive forms: value, status, touched and disable()', async () => {
  const fixture = TestBed.createComponent(Host);
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
  };
  await settle();
  const el = (fixture.nativeElement as HTMLElement).querySelector(
    'war-combo-box',
  ) as HTMLElement & { value: string; options: unknown[]; inert: boolean };
  const host = fixture.componentInstance;
  expect(el.value).toBe('Lisbon');
  expect(el.options).toHaveLength(3);
  host.control.setValue('Oslo');
  await settle();
  expect(el.value).toBe('Oslo');
  el.value = 'Lima';
  el.dispatchEvent(
    new CustomEvent('war-change', {
      detail: { value: 'Lima', reason: 'select' },
      bubbles: true,
    }),
  );
  await settle();
  expect(host.control.value).toBe('Lima');
  expect(host.control.dirty).toBe(true);
  host.control.setValue('');
  expect(host.control.valid).toBe(false);
  host.control.disable();
  await settle();
  expect(host.control.status).toBe('DISABLED');
  host.options.set(['Rome']);
  await settle();
  expect(el.options).toEqual(['Rome']);
});
