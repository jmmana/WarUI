import { afterEach, describe, expect, it } from 'vitest';
import './war-tour.js';
import {
  createSettleDelay,
  createTour,
  getRoot,
} from './__fixtures__/tour-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('war-tour targets, waiting and triggers', () => {
  it('highlights an existing target and reports a missing one', async () => {
    const anchor = document.createElement('button');
    anchor.id = 'anchor';
    document.body.append(anchor);
    const tour = await createTour();
    tour.steps = [
      { id: 'a', title: 'A', target: '#anchor' },
      { id: 'b', title: 'B', target: '#missing', onMissing: 'center' },
    ];
    const missing: unknown[] = [];
    tour.addEventListener('war-missing-target', (e) =>
      missing.push((e as CustomEvent).detail),
    );
    tour.start();
    await createSettleDelay();
    expect(tour.targetElements).toEqual([anchor]);
    tour.next();
    await createSettleDelay();
    expect(missing).toHaveLength(1);
    expect(tour.targetElements).toEqual([]);
  });

  it('skips a step whose target is missing when onMissing is skip', async () => {
    const tour = await createTour();
    tour.steps = [
      { id: 'a', title: 'A' },
      { id: 'b', title: 'B', target: '#gone', onMissing: 'skip' },
      { id: 'c', title: 'C' },
    ];
    tour.start();
    await createSettleDelay();
    tour.next();
    await createSettleDelay();
    await createSettleDelay();
    expect(tour.getState().step).toBe('c');
  });

  it('resolves function and element targets', async () => {
    const anchor = document.createElement('div');
    document.body.append(anchor);
    const tour = await createTour();
    tour.steps = [{ id: 'a', title: 'A', target: () => anchor }];
    tour.start();
    await createSettleDelay();
    expect(tour.targetElements).toEqual([anchor]);
    tour.steps = [{ id: 'a', title: 'A', target: anchor }];
    tour.start();
    await createSettleDelay();
    expect(tour.targetElements).toEqual([anchor]);
  });

  it('waits for a selector to appear before showing a step', async () => {
    const tour = await createTour();
    tour.steps = [{ id: 'a', title: 'A', waitFor: '#late', timeout: 1000 }];
    tour.start();
    await createSettleDelay();
    expect(getRoot(tour).querySelector('[role="status"]')).not.toBeNull();
    const late = document.createElement('div');
    late.id = 'late';
    document.body.append(late);
    await new Promise((done) => setTimeout(done, 120));
    expect(getRoot(tour).querySelector('[role="status"]')).toBeNull();
  });

  it('waits for a promise and gives up after the timeout', async () => {
    const tour = await createTour();
    tour.steps = [
      {
        id: 'a',
        title: 'A',
        waitFor: () => new Promise(() => undefined),
        timeout: 20,
      },
    ];
    tour.start();
    await new Promise((done) => setTimeout(done, 80));
    expect(tour.opened).toBe(true);
  });

  it('lets a before-step listener delay the step with wait()', async () => {
    const tour = await createTour();
    let release: () => void = () => undefined;
    tour.addEventListener('war-before-step', (event) => {
      (
        event as CustomEvent<{ wait: (p: Promise<unknown>) => void }>
      ).detail.wait(new Promise<void>((done) => (release = done)));
    });
    tour.start();
    await createSettleDelay();
    release();
    await createSettleDelay();
    expect(tour.getState().step).toBe('a');
  });

  it('starts a tour when a trigger event is reported, up to max', async () => {
    const tour = await createTour();
    tour.register('promo', { steps: [{ id: 'p', title: 'P' }] });
    tour.triggers = [{ event: 'upgrade', tour: 'promo', max: 1 }] as never;
    expect(tour.notify('other')).toBe(false);
    expect(tour.notify('upgrade')).toBe(true);
    await createSettleDelay();
    tour.skip();
    await createSettleDelay();
    expect(tour.notify('upgrade')).toBe(false);
  });

  it('auto-starts when auto-start is set', async () => {
    const tour = await createTour();
    expect(tour.checkAutoStart()).toBe(true);
    await createSettleDelay();
    expect(tour.opened).toBe(true);
  });

  it('waits to auto-start while a dialog is open', async () => {
    const tour = await createTour({ startGuards: ['modal'] });
    const dialog = document.createElement('dialog');
    document.body.append(dialog);
    dialog.setAttribute('open', '');
    expect(tour.checkAutoStart()).toBe(false);
    expect(tour.blockedReason()).toBe('a dialog is open');
  });

  it('navigates to another route and keeps the step to resume', async () => {
    const tour = await createTour({ route: '/home' });
    tour.steps = [
      { id: 'a', title: 'A' },
      { id: 'b', title: 'B', route: '/other' },
    ];
    const routes: string[] = [];
    tour.addEventListener('war-navigate', (e: Event) => {
      if (!(e instanceof CustomEvent)) return;
      const detail: unknown = e.detail;
      if (typeof detail === 'object' && detail !== null && 'route' in detail && typeof detail.route === 'string')
        routes.push(detail.route);
    });
    tour.start();
    await createSettleDelay();
    tour.next();
    await createSettleDelay();
    expect(routes).toEqual(['/other']);
    expect(tour.opened).toBe(false);
  });

  it('renders markdown steps with safe links and emphasis', async () => {
    const tour = await createTour();
    tour.steps = [
      {
        id: 'a',
        title: 'A',
        markdown:
          '**bold** *it* `code` [ok](https://example.com) [bad](javascript:alert(1))',
      },
    ];
    tour.start();
    await createSettleDelay();
    expect(getRoot(tour).querySelector('strong')?.textContent).toBe('bold');
    expect(getRoot(tour).querySelector('em')?.textContent).toBe('it');
    expect(getRoot(tour).querySelector('code')?.textContent).toBe('code');
    expect(getRoot(tour).querySelector('a')?.getAttribute('href')).toBe(
      'https://example.com',
    );
    expect(getRoot(tour).innerHTML).not.toContain('javascript:');
  });

  it('fills variables in titles and text', async () => {
    const tour = await createTour({ variables: { name: 'Ana' } });
    tour.steps = [{ id: 'a', title: 'Hi {name}', text: 'Welcome {name}' }];
    tour.start();
    await createSettleDelay();
    expect(getRoot(tour).textContent).toContain('Hi Ana');
  });

  it('exports the steps as text with the current one marked', async () => {
    const tour = await createTour();
    tour.start();
    await createSettleDelay();
    const lines = tour.asText();
    expect(lines).toHaveLength(3);
    expect(lines[0]).toContain('(current)');
  });
});
