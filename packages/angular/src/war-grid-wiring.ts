import {
  effect,
  type ElementRef,
  type NgZone,
  type OutputEmitterRef,
  type Signal,
} from '@angular/core';
import type { WarGridElement } from '@warlockcode/warui-core';
import { type WarGridColumn } from './war-grid-options.js';

type Row = Record<string, unknown>;
type NativeGrid = WarGridElement<Row>;
export type GridRef = Signal<ElementRef<NativeGrid> | undefined>;

/** Copies the AG-style `headerName` into `header` when no header is set. */
export function withHeader(column: WarGridColumn): WarGridColumn {
  return column.headerName !== undefined && column.header === undefined
    ? { ...column, header: column.headerName }
    : column;
}

/** Runs a write against the native grid element whenever its signals change. */
export function apply(
  ref: GridRef,
  write: (element: NativeGrid) => void,
): void {
  effect(() => {
    const element = ref()?.nativeElement;
    if (element) write(element);
  });
}

/** Assigns an input to the element once it has a value. */
export function forward<T>(
  ref: GridRef,
  source: () => T | undefined,
  write: (element: NativeGrid, value: T) => void,
): void {
  apply(ref, (element) => {
    const value = source();
    if (value !== undefined) write(element, value);
  });
}

/** Re-emits a native grid event through an Angular output. */
export function listen<T extends Event>(
  ref: GridRef,
  zone: NgZone | null,
  type: string,
  target: OutputEmitterRef<T>,
): void {
  effect((onCleanup) => {
    const element = ref()?.nativeElement;
    if (!element) return;
    const listener = (event: Event) => target.emit(event as T);
    const add = () => element.addEventListener(type, listener);
    if (zone) zone.runOutsideAngular(add);
    else add();
    onCleanup(() => element.removeEventListener(type, listener));
  });
}
