# @warlockcode/warui-angular

Angular integration for WarUI. This scaffold exports the package version.

The Angular adapter builds as an Angular Package Format library with
partial Ivy compilation. Use the built `dist/` directory for package
inspection. The generated test fixture is compiled separately for tests
and is outside the public entry point.

## OnPush and zoneless change detection (GRID-A02-F11)

`WarGridComponent` uses `ChangeDetectionStrategy.OnPush`. Angular only checks
the component when a signal input changes, an output emits, or `markForCheck()`
is called explicitly. Scroll, resize, and pointer events on the native
`<war-grid>` element do not trigger application-wide change detection.

### Zone policy

When `zone.js` is present, the component injects `NgZone` (optionally) and
registers its native DOM event listeners via `runOutsideAngular()`. This means
scrolling a large grid adds **zero** Angular CD cycles. Outputs (`cellClick`,
`selectionChange`) re-enter the zone automatically through Angular's `output()`
primitive, so the host view is updated exactly once per user event.

In zoneless applications (`provideZonelessChangeDetection`) the component works
without any changes — `NgZone` is `null`-injected and the listeners are attached
directly.

```ts
// Host with OnPush — only re-checked when signal inputs change.
@Component({
  standalone: true,
  imports: [WarGridComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <war-grid-angular
      [rowData]="rows()"
      (cellClick)="onCell($event)"
    ></war-grid-angular>
  `,
})
export class OnPushPage {
  readonly rows = signal([{ id: 1, name: 'Alpha' }]);
  onCell(e: CustomEvent): void { /* runs inside Angular zone */ }
}
```
