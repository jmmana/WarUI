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
  readonly open = signal(false);
}

Component({
  standalone: true,
  imports: [WarDrawer],
  template: `
    <war-drawer-angular
      [open]="open()"
      [controlled]="true"
      heading="Settings"
      (openChange)="open.set($event)"
    ></war-drawer-angular>
  `,
})(Host);

beforeAll(() => {
  TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
});

afterEach(() => TestBed.resetTestingModule());

test('DRAW-A13-F04 / DRAW-A02-F03 the open signal and openChange stay in sync', async () => {
  const fixture = TestBed.createComponent(Host);
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
  };
  await settle();
  document.body.append(fixture.nativeElement as HTMLElement);
  const drawer = (fixture.nativeElement as HTMLElement).querySelector(
    'war-drawer',
  ) as HTMLElement & { open: boolean; updateComplete: Promise<unknown> };
  expect(drawer.open).toBe(false);

  fixture.componentInstance.open.set(true);
  await settle();
  await drawer.updateComplete;
  expect(drawer.open).toBe(true);

  drawer.dispatchEvent(
    new CustomEvent('war-open-change', {
      detail: { open: false, reason: 'button' },
      bubbles: true,
      cancelable: true,
    }),
  );
  expect(fixture.componentInstance.open()).toBe(false);
});
