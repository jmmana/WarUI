import '@angular/compiler';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import { afterEach, beforeAll, expect, test } from 'vitest';
import { WarCarouselSlideDirective } from '@warui/angular-test-entry';
import { WarCarousel } from '@warui/angular-test-generated/WarCarousel.js';
import '@warlockcode/warui/components/carousel/war-carousel';

class Host {
  readonly slides = Array.from({ length: 10 }, (_, i) => i);
  readonly reach = signal(1);
  readonly index = signal(0);
  created = 0;
  mounted() {
    this.created++;
    return '';
  }
}

Component({
  standalone: true,
  imports: [WarCarousel, WarCarouselSlideDirective],
  template: `
    <war-carousel-angular
      label="Charts"
      aspectRatio="16/9"
      [activeIndex]="index()"
    >
      @for (n of slides; track n) {
        <div
          *warCarouselSlide="
            let i = index;
            let active = active;
            preloadAdjacent: reach();
            keep: 'destroy'
          "
          class="chart"
        >
          Chart {{ i }} {{ active ? '(active)' : '' }}{{ mounted() }}
        </div>
      }
    </war-carousel-angular>
  `,
})(Host);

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

test('CARO-A10-F05: mounts only the active slide and its neighbours', async () => {
  const fixture = TestBed.createComponent(Host);
  await settle(fixture);
  const root = fixture.nativeElement as HTMLElement;
  const slides = [...root.querySelectorAll('[data-war-lazy-slide]')];
  expect(slides).toHaveLength(10);
  expect(root.querySelectorAll('.chart')).toHaveLength(2);
  expect(slides[0]!.textContent).toContain('Chart 0 (active)');
  expect(slides[2]!.hasAttribute('data-war-mounted')).toBe(false);
  // The placeholder holds its shape before anything is created.
  expect((slides[5] as HTMLElement).style.aspectRatio).toContain('16');
});

test('CARO-A10-F05: jumping to a far slide mounts it and destroys the ones left behind', async () => {
  const fixture = TestBed.createComponent(Host);
  await settle(fixture);
  fixture.componentInstance.index.set(9);
  await settle(fixture);
  const carousel = (fixture.nativeElement as HTMLElement).querySelector(
    'war-carousel',
  ) as HTMLElement & { activeIndex: number; updateComplete: Promise<unknown> };
  await carousel.updateComplete;
  carousel.dispatchEvent(
    new CustomEvent('war-slide-change', { detail: { index: 9 } }),
  );
  await settle(fixture);
  const root = fixture.nativeElement as HTMLElement;
  const mounted = [...root.querySelectorAll('[data-war-mounted]')].map((n) =>
    (n.textContent ?? '').trim(),
  );
  expect(mounted.join(' ')).toContain('Chart 9 (active)');
  expect(mounted.join(' ')).not.toContain('Chart 0');
  expect(root.querySelectorAll('.chart')).toHaveLength(2);
});

test('CARO-A10-F05: preloadAdjacent 0 mounts the active slide alone and slides keep their labels', async () => {
  const fixture = TestBed.createComponent(Host);
  fixture.componentInstance.reach.set(0);
  await settle(fixture);
  const root = fixture.nativeElement as HTMLElement;
  expect(root.querySelectorAll('.chart')).toHaveLength(1);
  const labels = [...root.querySelectorAll('[data-war-lazy-slide]')].map((n) =>
    n.getAttribute('aria-label'),
  );
  expect(labels[7]).toBe('8 of 10');
});
