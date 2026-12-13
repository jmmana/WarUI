import { expect, it, vi } from 'vitest';
import { Subject } from 'rxjs';
import type { DestroyRef } from '@angular/core';
import type { WarAppBar } from '@warlockcode/warui';
import {
  WarAppBarService,
  type AppBarPageMeta,
} from './war-app-bar-service.js';
function scope() {
  const callbacks: (() => void)[] = [];
  return {
    ref: {
      onDestroy: (fn: () => void) => {
        callbacks.push(fn);
        return () => {};
      },
    } as unknown as DestroyRef,
    destroy: () => callbacks.forEach((fn) => fn()),
  };
}
it('APPB-A10-F05 exposes signals and prevents stale route cleanup and emissions', () => {
  const service = new WarAppBarService();
  const first = scope();
  const second = scope();
  const oldData = new Subject<AppBarPageMeta>();
  const newData = new Subject<AppBarPageMeta>();
  const setPageMeta = vi.fn();
  const bar = { setPageMeta } as unknown as WarAppBar;
  const detach = service.attach(bar);
  service.connectRoute({ data: oldData }, first.ref);
  oldData.next({
    pageTitle: 'Members',
    breadcrumbs: [{ label: 'Members' }],
    saveStatus: 'saved',
  });
  service.setSelection(3, first.ref);
  expect(service.pageTitle()).toBe('Members');
  expect(service.selectionMode()).toBe(true);
  expect(service.saveStatus()).toBe('saved');
  expect(bar.selectedCount).toBe(3);
  service.connectRoute({ data: newData }, second.ref);
  newData.next({ pageTitle: 'Settings' });
  oldData.next({ pageTitle: 'Stale' });
  first.destroy();
  expect(service.pageTitle()).toBe('Settings');
  expect(service.breadcrumbs()).toEqual([]);
  expect(service.selectionMode()).toBe(false);
  second.destroy();
  expect(service.pageTitle()).toBe('');
  detach();
  setPageMeta.mockClear();
  service.setPageMeta({ pageTitle: 'Detached' });
  expect(setPageMeta).not.toHaveBeenCalled();
});
