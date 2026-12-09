import '@angular/compiler';
import {
  ChangeDetectionStrategy,
  Component,
  signal,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import { afterEach, beforeAll, expect, test, vi } from 'vitest';
import {
  WarLoadingOverlayDirective,
  WarSpinnerComponent,
  provideWarUI,
} from '@warui/angular-test-entry';
import '@warlockcode/warui/components/spinner/war-spinner';
import { defineWarSpinner } from '@warlockcode/warui';

class SpinnerHost {
  readonly isLoading = signal(true);
  readonly progress = signal(35);
  readonly cancelled = vi.fn();
}

Component({
  standalone: true,
  imports: [WarSpinnerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <war-spinner-angular
      [spinning]="isLoading()"
      [determinate]="true"
      [value]="progress()"
      [cancelable]="true"
      size="lg"
      (cancel)="cancelled($event)"
    >
      <span slot="label">Angular Loading</span>
    </war-spinner-angular>
  `,
})(SpinnerHost);

class OverlayHost {
  readonly isSaving = signal(false);
  readonly block = signal(true);
}

Component({
  standalone: true,
  imports: [WarLoadingOverlayDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      style="position: sticky"
      [warLoadingOverlay]="isSaving()"
      warLoadingLabel="Saving form..."
      [warLoadingBlock]="block()"
    >
      <input type="text" aria-label="Name" />
    </form>
  `,
})(OverlayHost);

class ScopedHost {}

Component({
  standalone: true,
  imports: [WarSpinnerComponent],
  providers: [
    provideWarUI({
      tagPrefix: 'ng-scoped',
      size: 'sm',
      variant: 'success',
      locale: 'es',
    }),
  ],
  template: `<war-spinner-angular />`,
})(ScopedHost);

beforeAll(() => {
  defineWarSpinner('ng-scoped-spinner');
  try {
    TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
  } catch {
    // Test environment already initialized by another suite in the same worker.
  }
});

afterEach(() => {
  TestBed.resetTestingModule();
  document.body.replaceChildren();
});

test('SPIN-A08-F04: binds Signal inputs in OnPush view and emits (cancel)', async () => {
  const fixture = TestBed.createComponent(SpinnerHost);
  fixture.detectChanges();
  await fixture.whenStable();

  const spinner = (fixture.nativeElement as HTMLElement).querySelector(
    'war-spinner',
  ) as HTMLElement & {
    spinning: boolean;
    value: number;
    size: string;
    updateComplete: Promise<unknown>;
  };
  expect(spinner).not.toBeNull();
  await spinner.updateComplete;

  expect(spinner.spinning).toBe(true);
  expect(spinner.value).toBe(35);
  expect(spinner.size).toBe('lg');
  expect(spinner.querySelector('[slot="label"]')?.textContent).toBe(
    'Angular Loading',
  );

  fixture.componentInstance.progress.set(80);
  fixture.componentInstance.isLoading.set(false);
  fixture.detectChanges();
  await fixture.whenStable();
  await spinner.updateComplete;
  expect(spinner.value).toBe(80);
  expect(spinner.spinning).toBe(false);

  const cancelBtn = spinner.shadowRoot?.querySelector(
    '[part~="cancel"]',
  ) as HTMLButtonElement | null;
  cancelBtn?.click();
  expect(fixture.componentInstance.cancelled).toHaveBeenCalledTimes(1);

  fixture.destroy();
  expect(
    (fixture.nativeElement as HTMLElement).querySelector('war-spinner'),
  ).toBeNull();
});

test('SPIN-A08-F05: WarLoadingOverlayDirective mounts/cleans overlay, inert, and preserves sticky positioning', async () => {
  const fixture = TestBed.createComponent(OverlayHost);
  fixture.detectChanges();
  await fixture.whenStable();

  const form = (fixture.nativeElement as HTMLElement).querySelector(
    'form',
  ) as HTMLFormElement;
  const input = form.querySelector('input') as HTMLInputElement;
  expect(form.style.position).toBe('sticky');
  expect(form.querySelector('war-spinner')).toBeNull();

  fixture.componentInstance.isSaving.set(true);
  fixture.detectChanges();
  await fixture.whenStable();

  const spinner = form.querySelector('war-spinner') as HTMLElement & {
    updateComplete: Promise<unknown>;
  };
  expect(spinner).not.toBeNull();
  await spinner.updateComplete;
  expect(form.style.position).toBe('sticky');
  expect(input.hasAttribute('inert')).toBe(true);

  fixture.componentInstance.isSaving.set(false);
  fixture.detectChanges();
  await fixture.whenStable();
  expect(form.querySelector('war-spinner')).toBeNull();
  expect(input.hasAttribute('inert')).toBe(false);
  expect(form.style.position).toBe('sticky');

  fixture.componentInstance.isSaving.set(true);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.destroy();
  expect(input.hasAttribute('inert')).toBe(false);
});

test('SPIN-A08-F10 & F11: provideWarUI routes tagPrefix and defaults', async () => {
  const fixture = TestBed.createComponent(ScopedHost);
  fixture.detectChanges();
  await fixture.whenStable();

  const scoped = (fixture.nativeElement as HTMLElement).querySelector(
    'ng-scoped-spinner',
  ) as HTMLElement & {
    size: string;
    variant: string;
    resolvedLocale: string;
    updateComplete: Promise<unknown>;
  };
  expect(scoped).not.toBeNull();
  await scoped.updateComplete;
  expect(scoped.size).toBe('sm');
  expect(scoped.variant).toBe('success');
  expect(scoped.resolvedLocale).toBe('es');
});
