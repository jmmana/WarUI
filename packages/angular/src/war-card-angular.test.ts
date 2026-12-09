import '@angular/compiler';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  ChangeDetectionStrategy,
  Component,
  NgModule,
  signal,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import { afterEach, beforeAll, expect, test } from 'vitest';

// The generated wrapper uses signal inputs, which only work after the Angular
// compiler ran, so the test compiles WarCard.ts and WarCardGroup.ts first.
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist', 'card-tests');

interface CardClass {
  new (): unknown;
}
let WarCard: CardClass;
let WarCardGroup: CardClass;

class NativeCard extends HTMLElement {
  expanded = false;
  collapsible = false;
  heading = '';
  validationErrors: string[] = [];
  expand(): void {
    this.expanded = true;
    this.dispatchEvent(
      new CustomEvent('war-expand-change', {
        detail: { expanded: true },
        bubbles: true,
        composed: true,
      }),
    );
  }
}
class NativeGroup extends HTMLElement {
  columns = 1;
  columnBreakpoints: unknown[] = [];
}

beforeAll(async () => {
  const config = join(root, 'dist', 'card-tests.tsconfig.json');
  mkdirSync(join(root, 'dist'), { recursive: true });
  writeFileSync(
    config,
    JSON.stringify({
      extends: '../tsconfig.lib.json',
      compilerOptions: { rootDir: '../src', outDir: './card-tests' },
      angularCompilerOptions: { compilationMode: 'full' },
      files: [
        '../src/generated/WarCard.ts',
        '../src/generated/WarCardGroup.ts',
      ],
    }),
  );
  execFileSync(join(root, 'node_modules', '.bin', 'ngc'), ['-p', config], {
    cwd: root,
    stdio: 'pipe',
  });
  const base = pathToFileURL(join(out, 'generated')).href;
  WarCard = ((await import(`${base}/WarCard.js`)) as { WarCard: CardClass })
    .WarCard;
  WarCardGroup = (
    (await import(`${base}/WarCardGroup.js`)) as { WarCardGroup: CardClass }
  ).WarCardGroup;
  if (!customElements.get('war-card'))
    customElements.define('war-card', NativeCard);
  if (!customElements.get('war-card-group'))
    customElements.define('war-card-group', NativeGroup);
  TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
}, 180_000);

afterEach(() => TestBed.resetTestingModule());

function host(
  template: string,
  strategy: ChangeDetectionStrategy,
  imports: unknown[] = [WarCard, WarCardGroup],
) {
  class Host {
    readonly expanded = signal(false);
    readonly seen: unknown[] = [];
    readonly errors = signal<string[]>([]);
    readonly columns = signal(2);
    onChange(event: CustomEvent<{ expanded: boolean }>): void {
      this.seen.push(event.detail);
      this.expanded.set(event.detail.expanded);
    }
  }
  Component({
    standalone: true,
    imports: imports as never[],
    template,
    changeDetection: strategy,
  })(Host);
  return Host;
}

const TEMPLATE = `<war-card-angular heading="Angular" [collapsible]="true" [expanded]="expanded()" [validationErrors]="errors()" (expandChange)="onChange($event)"><p>Body</p><button slot="actions">Go</button></war-card-angular>`;

for (const [name, strategy] of [
  ['default', ChangeDetectionStrategy.Default],
  ['OnPush', ChangeDetectionStrategy.OnPush],
] as const) {
  test(`CARD-A10-F02: signal bindings and the expandChange output work with ${name} change detection`, async () => {
    const fixture = TestBed.createComponent(host(TEMPLATE, strategy));
    fixture.detectChanges();
    await fixture.whenStable();
    const element = (fixture.nativeElement as HTMLElement).querySelector(
      'war-card',
    ) as NativeCard;
    expect(element.heading).toBe('Angular');
    expect(element.expanded).toBe(false);
    fixture.componentInstance.expanded.set(true);
    fixture.componentInstance.errors.set(['Required']);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(element.expanded).toBe(true);
    expect(element.validationErrors).toEqual(['Required']);
    element.expand();
    expect(fixture.componentInstance.seen).toEqual([{ expanded: true }]);
  });
}

test('CARD-A10-F02: the outputs emit the CustomEvent of the element with its detail', () => {
  const fixture = TestBed.createComponent(
    host(TEMPLATE, ChangeDetectionStrategy.Default),
  );
  fixture.detectChanges();
  const element = (fixture.nativeElement as HTMLElement).querySelector(
    'war-card',
  ) as NativeCard;
  element.dispatchEvent(
    new CustomEvent('war-expand-change', {
      detail: { expanded: false },
      bubbles: true,
      composed: true,
    }),
  );
  expect(fixture.componentInstance.seen).toEqual([{ expanded: false }]);
});

test('CARD-A10-F02: standalone and NgModule imports both resolve the component', () => {
  class CardModule {}
  NgModule({ imports: [WarCard as never], exports: [WarCard as never] })(
    CardModule,
  );
  const fixture = TestBed.createComponent(
    host(TEMPLATE, ChangeDetectionStrategy.Default, [CardModule]),
  );
  fixture.detectChanges();
  expect(
    (fixture.nativeElement as HTMLElement).querySelector('war-card'),
  ).not.toBeNull();
});

test('CARD-A10-F02: projected content keeps its slot attributes and the wrapper adds no ARIA', () => {
  const fixture = TestBed.createComponent(
    host(TEMPLATE, ChangeDetectionStrategy.Default),
  );
  fixture.detectChanges();
  const element = (fixture.nativeElement as HTMLElement).querySelector(
    'war-card',
  )!;
  expect(element.querySelector('[slot=actions]')!.textContent).toBe('Go');
  expect(element.querySelector('p')!.textContent).toBe('Body');
  expect(element.hasAttribute('role')).toBe(false);
  expect(element.hasAttribute('aria-hidden')).toBe(false);
});

test('CARD-A10-F10: the group wrapper binds columns', async () => {
  const fixture = TestBed.createComponent(
    host(
      `<war-card-group-angular [columns]="columns()" [columnBreakpoints]="[{ minWidth: 600, columns: 3 }]"></war-card-group-angular>`,
      ChangeDetectionStrategy.OnPush,
    ),
  );
  fixture.detectChanges();
  await fixture.whenStable();
  const element = (fixture.nativeElement as HTMLElement).querySelector(
    'war-card-group',
  ) as NativeGroup;
  expect(element.columns).toBe(2);
  expect(element.columnBreakpoints).toEqual([{ minWidth: 600, columns: 3 }]);
});

test('CARD-A10-F11: zoneless host receives the composed event through the output', () => {
  const fixture = TestBed.createComponent(
    host(TEMPLATE, ChangeDetectionStrategy.OnPush),
  );
  fixture.detectChanges();
  const element = (fixture.nativeElement as HTMLElement).querySelector(
    'war-card',
  ) as NativeCard;
  element.expand();
  expect(fixture.componentInstance.seen).toHaveLength(1);
  expect(fixture.componentInstance.expanded()).toBe(true);
});
