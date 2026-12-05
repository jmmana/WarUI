import '@angular/compiler';
import {
  Component,
  provideZonelessChangeDetection,
  signal,
} from '@angular/core';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import { By } from '@angular/platform-browser';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import {
  gridConformanceProps,
  runGridAdapterConformance,
  type GridAdapter,
  type GridAdapterHarness,
  type GridAdapterProps,
  type GridConformanceRow,
} from '@warlockcode/warui-core';
import { WarGridModule, WarGridViewComponent } from '@warui/angular-test-entry';

type Props = GridAdapterProps<GridConformanceRow>;

// Host built with Component() applied as a function so the file parses
// without decorators; it binds every adapter input from one signal.
class Host {
  readonly p = signal<Props>(gridConformanceProps());
}
Component({
  standalone: true,
  imports: [WarGridModule],
  template: `<war-grid-view-angular
    [rows]="p().rows"
    [columns]="p().columns"
    [getRowId]="p().getRowId"
    [sort]="p().sort"
    [pageSize]="p().pageSize"
    [pageIndex]="p().pageIndex"
    [selectionMode]="p().selectionMode"
    [selection]="p().selection"
    [label]="p().label" />`,
})(Host);

beforeAll(() => {
  TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
});
afterEach(() => TestBed.resetTestingModule());

function angularHarness(): GridAdapterHarness {
  return {
    name: 'angular (zoneless)',
    async mount(props) {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [provideZonelessChangeDetection()],
      });
      const fixture = TestBed.createComponent(Host);
      fixture.componentInstance.p.set(props);
      await fixture.whenStable();
      const child = fixture.debugElement.query(
        By.directive(WarGridViewComponent),
      );
      const component = child.componentInstance as WarGridViewComponent;
      return {
        container: child.nativeElement as Element,
        adapter:
          component.adapter as unknown as GridAdapter<GridConformanceRow>,
        async update(next) {
          fixture.componentInstance.p.set(next);
          await fixture.whenStable();
        },
        unmount() {
          fixture.destroy();
          return Promise.resolve();
        },
      };
    },
  };
}

describe('Angular WarGridModule (GRID-A01-F27)', () => {
  it('passes the shared conformance suite with zone-less change detection', async () => {
    const report = await runGridAdapterConformance(angularHarness());
    expect(report.results.filter((result) => !result.passed)).toEqual([]);
  });

  it('disposes the core when the component is destroyed', async () => {
    const mounted = await angularHarness().mount(gridConformanceProps());
    await mounted.adapter.settled();
    const api = mounted.adapter.getApi();
    expect(mounted.container.querySelector('[role=grid]')).not.toBeNull();
    await mounted.unmount();
    expect(api.isDisposed()).toBe(true);
  });

  it('emits gridReady with the adapter for zone-less hosts', async () => {
    class ReadyHost {
      ready: unknown;
    }
    Component({
      standalone: true,
      imports: [WarGridModule],
      template: `<war-grid-view-angular [rows]="rows" [columns]="columns"
        (gridReady)="ready = $event" />`,
    })(ReadyHost);
    Object.assign(ReadyHost.prototype, {
      rows: gridConformanceProps().rows,
      columns: gridConformanceProps().columns,
    });
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
    const fixture = TestBed.createComponent(ReadyHost);
    await fixture.whenStable();
    const adapter = fixture.componentInstance
      .ready as GridAdapter<GridConformanceRow>;
    expect(adapter.getApi().getRowCount()).toBe(5);
    fixture.destroy();
    expect(adapter.isDisposed()).toBe(true);
  });
});
