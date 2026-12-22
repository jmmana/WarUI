import '@angular/compiler';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import { afterEach, beforeAll, expect, test } from 'vitest';
import '@warlockcode/warui/components/drawer/war-drawer';
import { WarDrawer } from '@warui/angular-test-generated/WarDrawer.js';

class Host {
  readonly heading = signal<string | undefined>(undefined);
  readonly seen: Event[] = [];
}

Component({
  standalone: true,
  imports: [WarDrawer],
  template: `
    <war-drawer-angular
      [heading]="heading()"
      (openChangeEvent)="seen.push($event)"
    >
      <div class="inner"></div>
    </war-drawer-angular>
  `,
})(Host);

beforeAll(() => {
  TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
});

afterEach(() => TestBed.resetTestingModule());

test('cleared props get their default back and nested open events are ignored', async () => {
  const fixture = TestBed.createComponent(Host);
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
  };
  await settle();
  document.body.append(fixture.nativeElement as HTMLElement);
  const drawer = (fixture.nativeElement as HTMLElement).querySelector(
    'war-drawer',
  ) as HTMLElement & { heading?: string };
  const initial = drawer.heading;

  fixture.componentInstance.heading.set('Settings');
  await settle();
  expect(drawer.heading).toBe('Settings');
  fixture.componentInstance.heading.set(undefined);
  await settle();
  expect(drawer.heading).toBe(initial);

  const fire = (from: Element) =>
    from.dispatchEvent(
      new CustomEvent('war-open-change', {
        bubbles: true,
        composed: true,
        detail: { open: false },
      }),
    );
  fire(drawer.querySelector('.inner')!);
  expect(fixture.componentInstance.seen).toHaveLength(0);
  fire(drawer);
  expect(fixture.componentInstance.seen).toHaveLength(1);
});
