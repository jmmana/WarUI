import { afterEach, describe, expect, it } from 'vitest';
import './war-tour.js';
import {
  createSettleDelay,
  createTour,
  getRoot,
  getCard,
  getButton,
  emitKeydown,
} from './__fixtures__/tour-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('war-tour card and controls', () => {
  it('renders nothing until started, then a dialog with the step title', async () => {
    const tour = await createTour();
    expect(getCard(tour)).toBeNull();
    tour.start();
    await tour.updateComplete;
    await createSettleDelay();
    expect(tour.opened).toBe(true);
    expect(getCard(tour)).not.toBeNull();
    expect(getRoot(tour).textContent).toContain('First');
  });

  it('moves with the Next and Back buttons and finishes on the last step', async () => {
    const tour = await createTour();
    const ends: string[] = [];
    tour.addEventListener('war-tour-end', (e) =>
      ends.push((e as CustomEvent<{ reason: string }>).detail.reason),
    );
    tour.start();
    await createSettleDelay();
    getButton(tour, 'Next')!.click();
    await createSettleDelay();
    expect(tour.getState().step).toBe('b');
    getButton(tour, 'Back')!.click();
    await createSettleDelay();
    expect(tour.getState().step).toBe('a');
    tour.goTo('c');
    await createSettleDelay();
    (getButton(tour, 'Finish') ?? getButton(tour, 'Done'))!.click();
    await createSettleDelay();
    expect(ends).toEqual(['finished']);
    expect(tour.opened).toBe(false);
  });

  it('skips the tour with the Skip button', async () => {
    const tour = await createTour();
    const ends: string[] = [];
    tour.addEventListener('war-tour-end', (e) =>
      ends.push((e as CustomEvent<{ reason: string }>).detail.reason),
    );
    tour.start();
    await createSettleDelay();
    getButton(tour, 'Skip')!.click();
    await createSettleDelay();
    expect(ends).toEqual(['skipped']);
  });

  it('hides Skip when skippable is off and honors custom labels', async () => {
    const tour = await createTour({ skippable: false, nextLabel: 'Go on' });
    tour.start();
    await createSettleDelay();
    expect(getButton(tour, 'Skip')).toBeUndefined();
    expect(getButton(tour, 'Go on')).toBeDefined();
  });

  it('navigates with arrow keys, Home and End and closes with Escape', async () => {
    const tour = await createTour();
    tour.start();
    await createSettleDelay();
    await emitKeydown(tour, 'ArrowRight');
    expect(tour.getState().step).toBe('b');
    await emitKeydown(tour, 'ArrowLeft');
    expect(tour.getState().step).toBe('a');
    await emitKeydown(tour, 'End');
    expect(tour.getState().step).toBe('c');
    await emitKeydown(tour, 'Home');
    expect(tour.getState().step).toBe('a');
    await emitKeydown(tour, 'Escape');
    expect(tour.opened).toBe(false);
  });

  it('asks for confirmation before closing when confirmClose is set', async () => {
    const tour = await createTour({ confirmClose: true });
    tour.start();
    await createSettleDelay();
    await emitKeydown(tour, 'Escape');
    expect(tour.opened).toBe(true);
    expect(getRoot(tour).querySelector('[role="alert"]')).not.toBeNull();
    getButton(tour, 'Stay')!.click();
    await createSettleDelay();
    expect(getRoot(tour).querySelector('[role="alert"]')).toBeNull();
    await emitKeydown(tour, 'Escape');
    getButton(tour, 'Leave')!.click();
    await createSettleDelay();
    expect(tour.opened).toBe(false);
  });

  it('closes on Escape pressed anywhere in the document', async () => {
    const tour = await createTour();
    tour.start();
    await createSettleDelay();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await createSettleDelay();
    expect(tour.opened).toBe(false);
  });

  it('does not close on Escape when closeOnEsc is off', async () => {
    const tour = await createTour({ closeOnEsc: false });
    tour.start();
    await createSettleDelay();
    await emitKeydown(tour, 'Escape');
    expect(tour.opened).toBe(true);
  });

  it('renders step actions, branches and fires action events', async () => {
    const tour = await createTour();
    tour.steps = [
      {
        id: 'a',
        title: 'A',
        actions: [{ id: 'help', label: 'Help me' }],
        branches: [{ label: 'Go C', next: 'c' }],
      },
      { id: 'b', title: 'B' },
      { id: 'c', title: 'C' },
    ];
    const actions: string[] = [];
    tour.addEventListener('war-action', (e: Event) => {
      if (!(e instanceof CustomEvent)) return;
      const detail: unknown = e.detail;
      if (typeof detail === 'object' && detail !== null && 'id' in detail && typeof detail.id === 'string')
        actions.push(detail.id);
    });
    tour.start();
    await createSettleDelay();
    getButton(tour, 'Help me')!.click();
    expect(actions).toEqual(['help']);
    expect(getButton(tour, 'Next')).toBeUndefined();
    getButton(tour, 'Go C')!.click();
    await createSettleDelay();
    expect(tour.getState().step).toBe('c');
  });

  it('pauses to a bubble and resumes', async () => {
    const tour = await createTour();
    tour.start();
    await createSettleDelay();
    tour.pause();
    await createSettleDelay();
    tour.resume();
    await createSettleDelay();
    expect(tour.opened).toBe(true);
  });

  it('stops without finishing and can restart', async () => {
    const tour = await createTour();
    tour.start();
    await createSettleDelay();
    tour.skip();
    await createSettleDelay();
    expect(tour.opened).toBe(false);
    expect(tour.isCompleted()).toBe(false);
    expect(tour.start()).toBe(true);
  });
});
