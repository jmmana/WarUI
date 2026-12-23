import '@angular/compiler';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import { afterEach, beforeAll, expect, test } from 'vitest';
import '@warlockcode/warui/components/chip/war-chip-group';
// The group creates its chips from `items` but does not register them itself.
import '@warlockcode/warui/components/chip/war-chip';
import { WarChipGroup } from '@warui/angular-test-generated/WarChipGroup.js';

class Host {
  readonly control = new FormControl<string[]>(['a'], { nonNullable: true });
  readonly items = [
    { label: 'Alpha', value: 'a' },
    { label: 'Beta', value: 'b' },
  ];
}

Component({
  standalone: true,
  imports: [ReactiveFormsModule, WarChipGroup],
  template: `<war-chip-group-angular
    [formControl]="control"
    [items]="items"
    selectionMode="multiple"
  ></war-chip-group-angular>`,
})(Host);

beforeAll(() => {
  TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
});
afterEach(() => TestBed.resetTestingModule());

test('the form control follows what the user selects in the chip group', async () => {
  const fixture = TestBed.createComponent(Host);
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
  };
  await settle();
  const group = (fixture.nativeElement as HTMLElement).querySelector(
    'war-chip-group',
  ) as HTMLElement & { value: string[]; updateComplete: Promise<unknown> };
  const host = fixture.componentInstance;
  await group.updateComplete;
  expect(group.value).toEqual(['a']);
  expect(host.control.dirty).toBe(false);

  const chips = group.querySelectorAll<
    HTMLElement & { updateComplete: Promise<unknown> }
  >('war-chip');
  expect(chips).toHaveLength(2);
  await chips[1]!.updateComplete;
  chips[1]!.click();
  await new Promise((done) => setTimeout(done));
  await group.updateComplete;
  await settle();
  // The element selected it, so the form control must hold the same.
  expect(group.value).toEqual(['a', 'b']);

  expect(host.control.value).toEqual(['a', 'b']);
  expect(host.control.dirty).toBe(true);
});
