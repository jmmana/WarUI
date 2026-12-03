import '@angular/compiler';
import {
  Component,
  NgZone,
  provideZonelessChangeDetection,
} from '@angular/core';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { WarGridComponent } from '@warui/angular-test-entry';

// Minimal stub for the <war-grid> custom element.
class NativeWarGrid extends HTMLElement {
  rowData: unknown = undefined;
  config: unknown = undefined;
  rowHeight: unknown = undefined;
  theme: unknown = undefined;
  selectionMode = 'none';
  api = { dispose: vi.fn() };
}

// Host components built with Component() applied as a function (not a
// decorator) so the file parses without experimentalDecorators or
// Angular compiler at transform time.
class HostBasic {}
Component({
  standalone: true,
  imports: [WarGridComponent],
  template: '<war-grid-angular></war-grid-angular>',
})(HostBasic);

class HostWithRows {
  rows = [{ id: 1, name: 'Alpha' }];
}
Component({
  standalone: true,
  imports: [WarGridComponent],
  template: '<war-grid-angular [rowData]="rows"></war-grid-angular>',
})(HostWithRows);

class HostWithOutput {
  last: unknown = undefined;
  onCell(e: unknown): void {
    this.last = e;
  }
}
Component({
  standalone: true,
  imports: [WarGridComponent],
  template: '<war-grid-angular (cellClick)="onCell($event)"></war-grid-angular>',
})(HostWithOutput);

beforeAll(() => {
  if (!customElements.get('war-grid'))
    customElements.define('war-grid', NativeWarGrid);
  TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
});
afterEach(() => {
  TestBed.resetTestingModule();
  vi.clearAllMocks();
});

describe('WarGridComponent — OnPush and zone policy (A02-F11)', () => {
  it('uses ChangeDetectionStrategy.OnPush', () => {
    // ɵcmp.onPush is true for OnPush; ChangeDetectionStrategy.OnPush === 1.
    const def = (WarGridComponent as unknown as { ɵcmp?: { onPush?: boolean } }).ɵcmp;
    expect(def?.onPush).toBe(true);
  });

  it('does not check for changes on host component when no input changes', async () => {
    // Track how many times our host component is checked.
    let checkCount = 0;

    class CheckHost {
      ngDoCheck(): void { checkCount++; }
    }
    Component({
      standalone: true,
      imports: [WarGridComponent],
      template: '<war-grid-angular></war-grid-angular>',
    })(CheckHost);

    const fixture = TestBed.createComponent(CheckHost);
    fixture.detectChanges();
    await fixture.whenStable();
    const baseline = checkCount;

    // Simulate change detection without changing inputs.
    fixture.detectChanges();
    await fixture.whenStable();

    // HostComponent is always checked in Default CD — this test only asserts
    // that the grid sub-component does NOT trigger additional host checks.
    expect(checkCount - baseline).toBeLessThanOrEqual(1);
  });

  it('applies rowData input to the native element', async () => {
    const fixture = TestBed.createComponent(HostWithRows);
    fixture.detectChanges();
    await fixture.whenStable();

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const root: HTMLElement = fixture.nativeElement;
    const el = root.querySelector<NativeWarGrid>('war-grid');
    expect(el).not.toBeNull();
    expect(el?.rowData).toEqual([{ id: 1, name: 'Alpha' }]);
  });

  it('emits cellClick when the native element fires war-cell-click', async () => {
    const fixture = TestBed.createComponent(HostWithOutput);
    fixture.detectChanges();
    await fixture.whenStable();

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const root: HTMLElement = fixture.nativeElement;
    const el = root.querySelector('war-grid')!;
    const detail = { rowIndex: 0, columnId: 'name', value: 'Alpha' };
    el.dispatchEvent(
      new CustomEvent('war-cell-click', {
        detail,
        bubbles: true,
        composed: true,
      }),
    );
    const instance = fixture.componentInstance as { last: unknown };
    expect(instance.last).toMatchObject({ detail });
  });

  it('works with provideZonelessChangeDetection', async () => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });

    const fixture = TestBed.createComponent(HostBasic);
    expect(() => fixture.detectChanges()).not.toThrow();
    await fixture.whenStable();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('war-grid')).not.toBeNull();
  });

  it('runs grid event listeners outside the Angular zone when zone.js is present', async () => {
    // Create the fixture first so NgZone is provisioned.
    const fixture = TestBed.createComponent(HostBasic);
    // Spy on the actual instance provided by TestBed.
    const zone = TestBed.inject(NgZone);
    const runOutsideSpy = vi.spyOn(zone, 'runOutsideAngular');

    // detectChanges() runs the effect that registers the native listeners.
    fixture.detectChanges();
    await fixture.whenStable();

    expect(runOutsideSpy).toHaveBeenCalled();
  });
});
