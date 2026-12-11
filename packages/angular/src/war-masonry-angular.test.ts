import '@angular/compiler';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { WarMasonry, WarMasonryItemDirective } from '@warui/angular-test-entry';
import '@warlockcode/warui/components/masonry/war-masonry';

interface Card {
  id: number;
  title: string;
}

class DefaultHost {
  readonly cards = signal<Card[]>([
    { id: 1, title: 'One' },
    { id: 2, title: 'Two' },
  ]);
  readonly layouts = vi.fn();
}
class OnPushHost extends DefaultHost {}
class InputHost {
  readonly items = signal<Card[]>([{ id: 7, title: 'Seven' }]);
}

const projected = `
  <war-masonry-angular label="Cards" (layout)="layouts($event)">
    <article *warMasonryItem="let card of cards(); key: 'id'; let i = index">
      {{ i }}:{{ card.title }}
    </article>
  </war-masonry-angular>`;

Component({
  standalone: true,
  imports: [WarMasonry, WarMasonryItemDirective],
  template: projected,
})(DefaultHost);
Component({
  standalone: true,
  imports: [WarMasonry, WarMasonryItemDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: projected,
})(OnPushHost);
Component({
  standalone: true,
  imports: [WarMasonry],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<war-masonry-angular [items]="items()" />`,
})(InputHost);

beforeAll(() => {
  try {
    TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
  } catch {
    // Already initialized by another suite in the same worker.
  }
});

afterEach(() => {
  TestBed.resetTestingModule();
  document.body.replaceChildren();
});

const settle = async (fixture: {
  detectChanges(): void;
  whenStable(): Promise<unknown>;
}) => {
  fixture.detectChanges();
  await fixture.whenStable();
  await new Promise((resolve) => setTimeout(resolve, 0));
  fixture.detectChanges();
};

const texts = (root: HTMLElement) =>
  [...root.querySelectorAll('war-masonry > article')].map((a) =>
    a.textContent.replace(/\s+/g, ''),
  );

describe.each([
  ['default', DefaultHost],
  ['OnPush', OnPushHost],
] as const)('MSNRY-A08-F02 Angular (%s change detection)', (_name, Host) => {
  test('*warMasonryItem renders keyed items and follows add, remove and reorder', async () => {
    const fixture = TestBed.createComponent(Host);
    await settle(fixture);
    const root = fixture.nativeElement as HTMLElement;
    expect(texts(root)).toEqual(['0:One', '1:Two']);
    expect(
      [...root.querySelectorAll('war-masonry > article')].map((a) =>
        a.getAttribute('data-key'),
      ),
    ).toEqual(['1', '2']);

    const first = root.querySelector('article')!;
    fixture.componentInstance.cards.update((c) => [
      c[1]!,
      c[0]!,
      { id: 3, title: 'Three' },
    ]);
    await settle(fixture);
    expect(texts(root)).toEqual(['0:Two', '1:One', '2:Three']);
    // The moved item keeps its DOM node instead of being recreated.
    expect(root.querySelectorAll('article')[1]).toBe(first);

    fixture.componentInstance.cards.set([{ id: 3, title: 'Three' }]);
    await settle(fixture);
    expect(texts(root)).toEqual(['0:Three']);
  });

  test('the layout is refreshed after a change', async () => {
    const fixture = TestBed.createComponent(Host);
    await settle(fixture);
    const root = fixture.nativeElement as HTMLElement;
    const element = root.querySelector('war-masonry') as HTMLElement & {
      layout(): void;
      layoutCount: number;
    };
    const spy = vi.spyOn(element, 'layout');
    fixture.componentInstance.cards.update((c) => [
      ...c,
      { id: 9, title: 'Nine' },
    ]);
    await settle(fixture);
    expect(spy).toHaveBeenCalled();
  });

  test('imperative methods are available on the component instance', async () => {
    const fixture = TestBed.createComponent(Host);
    await settle(fixture);
    const masonry = fixture.debugElement.query(
      (node) => node.name === 'war-masonry-angular',
    ).componentInstance as WarMasonry;
    const element = (fixture.nativeElement as HTMLElement).querySelector(
      'war-masonry',
    ) as HTMLElement & { updateComplete: Promise<unknown> };
    masonry.appendItems([{ id: 'x', title: 'Extra' }]);
    await element.updateComplete;
    masonry.runLayout();
    expect(masonry.getColumnHeights().length).toBeGreaterThan(0);
    expect(masonry.getItemGeometry('x')?.key).toBe('x');
    masonry.removeItem('x');
    await element.updateComplete;
    masonry.runLayout();
    expect(masonry.getItemGeometry('x')).toBeUndefined();
    expect(masonry.moveItem(0, 1)).toBeTypeOf('boolean');
  });
});

describe('MSNRY-A08-F02 items bound through the input', () => {
  test('a signal-driven items input renders under OnPush', async () => {
    const fixture = TestBed.createComponent(InputHost);
    await settle(fixture);
    const element = (fixture.nativeElement as HTMLElement).querySelector(
      'war-masonry',
    ) as HTMLElement & { updateComplete: Promise<unknown> };
    await element.updateComplete;
    const keys = () =>
      [...element.shadowRoot!.querySelectorAll('.item')].map((n) =>
        n.getAttribute('data-key'),
      );
    expect(keys()).toEqual(['7']);
    fixture.componentInstance.items.update((i) => [
      ...i,
      { id: 8, title: 'Eight' },
    ]);
    await settle(fixture);
    await element.updateComplete;
    expect(keys()).toEqual(['7', '8']);
  });
});
