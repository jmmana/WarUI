import '@angular/compiler';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import { afterEach, beforeAll, expect, test, vi } from 'vitest';
import '@warlockcode/warui/components/month-year-picker/full';
import { WarMonthYearPicker } from '@warui/angular-test-generated/WarMonthYearPicker.js';

class Host {
  readonly control = new FormControl<unknown>(null);
}

Component({
  standalone: true,
  imports: [ReactiveFormsModule, WarMonthYearPicker],
  template: `<war-month-year-picker-angular
    [formControl]="control"
    [inline]="true"
  ></war-month-year-picker-angular>`,
})(Host);

beforeAll(() => {
  TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
});
afterEach(() => TestBed.resetTestingModule());

test('the form control receives the picked period and its clearing', async () => {
  const fixture = TestBed.createComponent(Host);
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
  };
  await settle();
  const picker = (fixture.nativeElement as HTMLElement).querySelector(
    'war-month-year-picker',
  ) as HTMLElement & {
    value: unknown;
    clear(): void;
    updateComplete: Promise<unknown>;
  };
  const { control } = fixture.componentInstance;
  await picker.updateComplete;
  expect(control.dirty).toBe(false);

  const cells = await vi.waitFor(() => {
    const found = picker.shadowRoot!.querySelectorAll<HTMLElement>('.myp-cell');
    expect(found).toHaveLength(12);
    return found;
  });
  cells[2]!.click();
  await settle();
  expect(control.value).toEqual(expect.objectContaining({ mode: 'month-year', month: 3 }));
  expect(picker.value).toBe(control.value);

  picker.clear();
  await settle();
  expect(control.value).toBeNull();
  expect(picker.value).toBeNull();

  control.setValue('2026-07');
  await settle();
  expect(picker.value).toBe('2026-07');
  control.reset();
  await settle();
  expect(picker.value).toBeNull();
});
