import { afterEach, describe, expect, it } from 'vitest';
import './war-tour.js';
import {
  fillVariables,
  parseMarkdown,
  placeCard,
  validateSteps,
} from './tour-model.js';
import type { WarTour } from './war-tour.js';

async function mount(): Promise<WarTour> {
  const element = document.createElement('war-tour');
  element.steps = [
    { id: 'a', title: 'A' },
    { id: 'b', title: 'B', when: { role: 'admin' } },
    { id: 'c', title: 'C' },
  ];
  document.body.append(element);
  await element.updateComplete;
  return element;
}

const settle = () => new Promise((done) => setTimeout(done, 10));

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('war-tour', () => {
  it('skips steps whose rule fails and finishes', async () => {
    const tour = await mount();
    const ends: string[] = [];
    tour.addEventListener('war-tour-end', (event) =>
      ends.push((event as CustomEvent<{ reason: string }>).detail.reason),
    );
    expect(tour.start()).toBe(true);
    await settle();
    expect(tour.getState().count).toBe(2);
    tour.next();
    await settle();
    expect(tour.getState().step).toBe('c');
    tour.next();
    expect(ends).toEqual(['finished']);
    expect(tour.isCompleted()).toBe(true);
    expect(tour.start('', 'auto')).toBe(false);
  });

  it('goes back along the path and ignores invalid steps', async () => {
    const tour = await mount();
    tour.context = { role: 'admin' };
    tour.start();
    await settle();
    expect(tour.goTo(99)).toBe(false);
    tour.goTo('c');
    await settle();
    tour.previous();
    await settle();
    expect(tour.getState().step).toBe('a');
  });

  it('lets a listener cancel a step and releases timers', async () => {
    const tour = await mount();
    tour.addEventListener('war-before-step', (event) => event.preventDefault());
    tour.autoAdvance = true;
    tour.start();
    await settle();
    expect(tour.getEventLog().some((e) => e.type === 'war-step-change')).toBe(
      false,
    );
    tour.remove();
    expect(tour.pendingTimers).toBe(0);
  });

  it('refuses broken definitions', async () => {
    const tour = await mount();
    expect(tour.loadTour('{')).toBe(false);
    expect(tour.loadTour({ steps: [{}] })).toBe(false);
    expect(tour.allSteps).toHaveLength(3);
  });
});

describe('tour model', () => {
  const bounds = { x: 0, y: 0, width: 800, height: 600 };

  it('flips a card that has no room', () => {
    const at = placeCard(
      { x: 100, y: 550, width: 50, height: 20 },
      { width: 200, height: 100 },
      bounds,
      'bottom',
    );
    expect(at.side).toBe('top');
  });

  it('keeps unsafe links as text and fills fallbacks', () => {
    expect(parseMarkdown('[x](javascript:1)')[0]?.tokens[0]?.kind).toBe('text');
    expect(fillVariables('Hi {name|there}', {})).toBe('Hi there');
  });

  it('reports duplicate ids and unknown targets', () => {
    expect(
      validateSteps(
        [
          { id: 'a', title: 'A' },
          { id: 'a', title: 'B', target: '#x' },
        ],
        () => false,
      ),
    ).toHaveLength(2);
  });
});
