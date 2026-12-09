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
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeAll, expect, it } from 'vitest';
import type { WarGridElement } from '@warlockcode/warui-core';
import { WarGridModule } from '@warui/angular-test-entry';

class Host {
  readonly quick = signal('');
  readonly columns = [{ id: 'name', field: 'name', headerName: 'Person' }];
  readonly rows = [{ name: 'Ada' }, { name: 'Grace' }, { name: 'Alan' }];
  readonly counts: number[] = [];
}
Component({
  standalone: true,
  imports: [WarGridModule],
  template: `<war-grid-angular
    [columns]="columns"
    [rowData]="rows"
    [pageSize]="2"
    [filterable]="true"
    [height]="300"
    caption="People"
    [announce]="true"
    [quickFilter]="quick()"
    (filterChange)="counts.push($event.detail.rowCount)"
  />`,
})(Host);

beforeAll(() => {
  TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
});
afterEach(() => TestBed.resetTestingModule());

it('draws the real <war-grid> and forwards properties and events', async () => {
  TestBed.configureTestingModule({
    providers: [provideZonelessChangeDetection()],
  });
  const fixture = TestBed.createComponent(Host);
  document.body.append(fixture.nativeElement as Element);
  await fixture.whenStable();
  const grid = (fixture.nativeElement as Element).querySelector(
    'war-grid',
  ) as WarGridElement;
  const names = () =>
    [...grid.querySelectorAll('[role=gridcell]')].map((c) => c.textContent);
  expect(names()).toEqual(['Ada', 'Grace']);
  expect(grid.textContent).toContain('Person');
  expect(grid.textContent).toContain('People');
  expect(grid.hasAttribute('announce')).toBe(true);
  expect(grid.querySelector('.wg-pager')).not.toBeNull();
  expect(grid.querySelectorAll('input[type=search]')).toHaveLength(1);
  fixture.componentInstance.quick.set('alan');
  await fixture.whenStable();
  expect(names()).toEqual(['Alan']);
  expect(fixture.componentInstance.counts).toEqual([1]);
  const api = grid.api;
  fixture.destroy();
  expect(api?.isDisposed()).toBe(true);
});
