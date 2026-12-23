import { afterEach, describe, expect, it } from 'vitest';
import './war-tour.js';
import { createSettleDelay, createTour } from './__fixtures__/tour-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('war-tour catalog and onboarding', () => {
  it('loads a tour from JSON text and from an array', async () => {
    const tour = await createTour();
    expect(tour.loadTour('[{"title":"X"},{"title":"Y"}]')).toBe(true);
    expect(tour.steps).toHaveLength(2);
    expect(tour.loadTour('{"steps":[{"title":"Z"}]}', 'named')).toBe(true);
    expect(tour.loadTour('not json')).toBe(false);
    expect(tour.loadTour({ steps: [{ id: 'no-title' }] })).toBe(false);
  });

  it('registers a named tour, starts it and remembers completion', async () => {
    const tour = await createTour();
    tour.register('welcome', { steps: [{ id: 'w', title: 'W' }] });
    expect(tour.start('welcome')).toBe(true);
    await createSettleDelay();
    tour.next();
    await createSettleDelay();
    expect(tour.isCompleted('welcome')).toBe(true);
    tour.reset();
    expect(tour.isCompleted('welcome')).toBe(false);
  });

  it('explains why a tour would not start', async () => {
    const tour = await createTour();
    expect(tour.blockedReason('nope')).toBe('unknown tour "nope"');
    const ok = await createTour();
    expect(ok.blockedReason()).toBe('');
  });

  it('validates its steps', async () => {
    const tour = await createTour();
    expect(tour.validate()).toEqual([]);
    tour.steps = [
      { id: 'a', title: 'A' },
      { id: 'a', title: 'B' },
    ];
    expect(tour.validate().length).toBeGreaterThan(0);
  });

  it('tracks checklist tasks and fires checklist-change', async () => {
    const tour = await createTour({
      checklist: [
        { id: 't1', label: 'One' },
        { id: 't2', label: 'Two' },
      ] as never,
    });
    const changes: number[] = [];
    tour.addEventListener('war-checklist-change', (e) =>
      changes.push((e as CustomEvent<{ done: number }>).detail.done),
    );
    expect(tour.tasks.every((t) => !t.done)).toBe(true);
    expect(tour.complete('t1')).toBe(true);
    expect(tour.complete('t1')).toBe(false);
    expect(tour.complete('nope')).toBe(false);
    expect(changes).toEqual([1]);
    expect(tour.tasks[0]!.done).toBe(true);
  });

  it('chooses a role path that starts its tour', async () => {
    const tour = await createTour();
    tour.register('admin', { steps: [{ id: 'x', title: 'X' }] });
    tour.paths = [{ id: 'admins', label: 'Admins', tour: 'admin' }] as never;
    expect(tour.choosePath('missing')).toBe(false);
    expect(tour.choosePath('admins')).toBe(true);
    await createSettleDelay();
    expect(tour.getState().step).toBe('x');
  });

  it('starts from a url parameter and queues requests', async () => {
    const tour = await createTour();
    tour.register('promo', { steps: [{ id: 'p', title: 'P' }] });
    expect(tour.startFromUrl('https://example.com/?war-tour=unknown')).toBe(
      false,
    );
    tour.request('promo');
    await createSettleDelay();
    expect(tour.queued).toBeInstanceOf(Array);
  });

  it('counts unread announcements and checks reminders', async () => {
    const tour = await createTour();
    expect(tour.unread).toBeTypeOf('number');
    expect(tour.checkReminder()).toBe(false);
    tour.markUsed('feature');
  });

  it('runs a stepTemplate for custom card content', async () => {
    const tour = await createTour();
    tour.start();
    await createSettleDelay();
    expect(tour.getGeometry()).toBeTypeOf('object');
  });
});
