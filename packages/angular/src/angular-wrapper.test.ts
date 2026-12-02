import '@angular/compiler';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import { afterEach, beforeAll, expect, test } from 'vitest';
import { WarFixture } from '@warui/angular-test-fixture';
import { WarEmptyState } from '@warui/angular-test-entry';
import '@warlockcode/warui/components/empty-state/war-empty-state';

class NativeFixture extends HTMLElement {
  value = '';
  disabled = false;
}

class TestForm {
  readonly control = new FormControl('initial', { nonNullable: true });
}

Component({
  standalone: true,
  imports: [ReactiveFormsModule, WarFixture],
  template:
    '<war-fixture-angular [formControl]="control"></war-fixture-angular>',
})(TestForm);

beforeAll(() => {
  if (!customElements.get('war-fixture'))
    customElements.define('war-fixture', NativeFixture);
  TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
});

afterEach(() => TestBed.resetTestingModule());

test('round-trips a FormControl value and disabled and touched state through the wrapper', async () => {
  const fixture = TestBed.createComponent(TestForm);
  fixture.detectChanges();
  await fixture.whenStable();
  const root: HTMLElement = fixture.nativeElement as HTMLElement;
  const element = root.querySelector<NativeFixture>('war-fixture');
  if (!element)
    throw new Error('The generated wrapper did not render its custom element');
  expect(element.value).toBe('initial');

  fixture.componentInstance.control.setValue('from Angular');
  fixture.detectChanges();
  await fixture.whenStable();
  expect(element.value).toBe('from Angular');

  element.value = 'from element';
  element.dispatchEvent(
    new CustomEvent('war-change', {
      detail: { value: element.value },
      bubbles: true,
      composed: true,
    }),
  );
  expect(fixture.componentInstance.control.value).toBe('from element');

  element.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
  expect(fixture.componentInstance.control.touched).toBe(true);

  fixture.componentInstance.control.disable();
  fixture.detectChanges();
  await fixture.whenStable();
  expect(element.disabled).toBe(true);
});

class EmptyStateHost {
  readonly title = signal('Initial title');
}

Component({
  standalone: true,
  imports: [WarEmptyState],
  template: `
    <war-empty-state-angular type="first-use" [title]="title()"
      (action)="title.set($event.detail.action)">
      <p slot="body">Projected text</p>
    </war-empty-state-angular>
  `,
})(EmptyStateHost);

test('binds an empty-state signal, projects content and forwards typed actions', async () => {
  const fixture = TestBed.createComponent(EmptyStateHost);
  fixture.detectChanges();
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  const element = root.querySelector('war-empty-state');
  if (!element) throw new Error('Missing generated empty-state element');
  expect(element.title).toBe('Initial title');
  expect(element.querySelector('[slot=body]')?.textContent).toBe(
    'Projected text',
  );

  element.dispatchEvent(
    new CustomEvent('war-action', {
      detail: { action: 'create', source: 'user' },
      bubbles: true,
    }),
  );
  expect(fixture.componentInstance.title()).toBe('create');
  fixture.detectChanges();
  await fixture.whenStable();
  expect(element.title).toBe('create');
});
