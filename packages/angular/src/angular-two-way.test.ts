import '@angular/compiler';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import { afterEach, beforeAll, expect, test } from 'vitest';
import { WarAlertDialog } from '@warui/angular-test-generated/WarAlertDialog.js';
import { WarModal } from '@warui/angular-test-generated/WarModal.js';
import { WarTabs } from '@warui/angular-test-generated/WarTabs.js';

class Host {
  readonly control = new FormControl('one', { nonNullable: true });
  readonly tab = signal('one');
  readonly asking = signal(true);
  readonly editing = signal(true);
}

Component({
  standalone: true,
  imports: [ReactiveFormsModule, WarTabs, WarAlertDialog, WarModal],
  template: `
    <war-tabs-angular id="form" [formControl]="control"></war-tabs-angular>
    <war-tabs-angular
      id="two"
      [value]="tab()"
      (valueChange)="tab.set($event)"
    ></war-tabs-angular>
    <war-alert-dialog-angular
      [open]="asking()"
      (openChange)="asking.set($event)"
    ></war-alert-dialog-angular>
    <war-modal-angular
      [open]="editing()"
      (openChange)="editing.set($event)"
    ></war-modal-angular>
  `,
})(Host);

beforeAll(() => {
  TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
});

afterEach(() => TestBed.resetTestingModule());

function change(target: Element, name: string, detail: unknown): void {
  target.dispatchEvent(
    new CustomEvent(name, { detail, bubbles: true, cancelable: true }),
  );
}

test('binds tabs with formControl and valueChange, and dialogs with openChange', async () => {
  const fixture = TestBed.createComponent(Host);
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
  };
  await settle();
  const root = fixture.nativeElement as HTMLElement;
  const find = (selector: string) =>
    root.querySelector(selector) as HTMLElement & {
      value: string;
      inert: boolean;
    };
  const form = find('#form war-tabs');
  const two = find('#two war-tabs');
  const host = fixture.componentInstance;
  expect(form.value).toBe('one');

  host.control.setValue('two');
  await settle();
  expect(form.value).toBe('two');

  change(form, 'war-value-change', 'three');
  change(two, 'war-value-change', 'three');
  await settle();
  expect(host.control.value).toBe('three');
  expect(host.tab()).toBe('three');

  const nested = two.appendChild(document.createElement('span'));
  change(nested, 'war-value-change', 'inner');
  expect(host.tab()).toBe('three');

  host.control.disable();
  await settle();
  expect(form.inert).toBe(true);

  change(find('war-alert-dialog'), 'war-open-change', { open: false });
  change(find('war-modal'), 'war-open-change', { open: false });
  expect(host.asking()).toBe(false);
  expect(host.editing()).toBe(false);
});
