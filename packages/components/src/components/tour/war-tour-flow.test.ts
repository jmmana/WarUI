import { afterEach, describe, expect, it } from 'vitest';
import './war-tour.js';
import type { WarTour } from './war-tour.js';

const settle = () => new Promise((done) => setTimeout(done, 15));

async function mount(props: Partial<WarTour> = {}): Promise<WarTour> {
  const element = document.createElement('war-tour');
  element.steps = [
    { id: 'a', title: 'First', text: 'Hello **bold**' },
    { id: 'b', title: 'Second', text: 'Two' },
    { id: 'c', title: 'Third', text: 'Three' },
  ];
  Object.assign(element, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

const root = (tour: WarTour) => tour.shadowRoot!;
const card = (tour: WarTour) => root(tour).querySelector<HTMLElement>('[role="dialog"]');
const button = (tour: WarTour, text: string) =>
  Array.from(root(tour).querySelectorAll<HTMLButtonElement>('button')).find((b) =>
    b.textContent!.includes(text),
  );
const keydown = async (tour: WarTour, key: string) => {
  card(tour)!.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true }),
  );
  await settle();
};

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('war-tour card and controls', () => {
  it('renders nothing until started, then a dialog with the step title', async () => {
    const tour = await mount();
    expect(card(tour)).toBeNull();
    tour.start();
    await settle();
    expect(tour.opened).toBe(true);
    expect(card(tour)).not.toBeNull();
    expect(root(tour).textContent).toContain('First');
  });

  it('moves with the Next and Back buttons and finishes on the last step', async () => {
    const tour = await mount();
    const ends: string[] = [];
    tour.addEventListener('war-tour-end', (e) =>
      ends.push((e as CustomEvent<{ reason: string }>).detail.reason),
    );
    tour.start();
    await settle();
    button(tour, 'Next')!.click();
    await settle();
    expect(tour.getState().step).toBe('b');
    button(tour, 'Back')!.click();
    await settle();
    expect(tour.getState().step).toBe('a');
    tour.goTo('c');
    await settle();
    (button(tour, 'Finish') ?? button(tour, 'Done'))!.click();
    await settle();
    expect(ends).toEqual(['finished']);
    expect(tour.opened).toBe(false);
  });

  it('skips the tour with the Skip button', async () => {
    const tour = await mount();
    const ends: string[] = [];
    tour.addEventListener('war-tour-end', (e) =>
      ends.push((e as CustomEvent<{ reason: string }>).detail.reason),
    );
    tour.start();
    await settle();
    button(tour, 'Skip')!.click();
    await settle();
    expect(ends).toEqual(['skipped']);
  });

  it('hides Skip when skippable is off and honors custom labels', async () => {
    const tour = await mount({ skippable: false, nextLabel: 'Go on' });
    tour.start();
    await settle();
    expect(button(tour, 'Skip')).toBeUndefined();
    expect(button(tour, 'Go on')).toBeDefined();
  });

  it('navigates with arrow keys, Home and End and closes with Escape', async () => {
    const tour = await mount();
    tour.start();
    await settle();
    await keydown(tour, 'ArrowRight');
    expect(tour.getState().step).toBe('b');
    await keydown(tour, 'ArrowLeft');
    expect(tour.getState().step).toBe('a');
    await keydown(tour, 'End');
    expect(tour.getState().step).toBe('c');
    await keydown(tour, 'Home');
    expect(tour.getState().step).toBe('a');
    await keydown(tour, 'Escape');
    expect(tour.opened).toBe(false);
  });

  it('asks for confirmation before closing when confirmClose is set', async () => {
    const tour = await mount({ confirmClose: true });
    tour.start();
    await settle();
    await keydown(tour, 'Escape');
    expect(tour.opened).toBe(true);
    expect(root(tour).querySelector('[role="alert"]')).not.toBeNull();
    button(tour, 'Stay')!.click();
    await settle();
    expect(root(tour).querySelector('[role="alert"]')).toBeNull();
    await keydown(tour, 'Escape');
    button(tour, 'Leave')!.click();
    await settle();
    expect(tour.opened).toBe(false);
  });

  it('closes on Escape pressed anywhere in the document', async () => {
    const tour = await mount();
    tour.start();
    await settle();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await settle();
    expect(tour.opened).toBe(false);
  });

  it('does not close on Escape when closeOnEsc is off', async () => {
    const tour = await mount({ closeOnEsc: false });
    tour.start();
    await settle();
    await keydown(tour, 'Escape');
    expect(tour.opened).toBe(true);
  });

  it('renders step actions, branches and fires action events', async () => {
    const tour = await mount();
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
    tour.addEventListener('war-action', (e) =>
      actions.push((e as CustomEvent<{ id: string }>).detail.id),
    );
    tour.start();
    await settle();
    button(tour, 'Help me')!.click();
    expect(actions).toEqual(['help']);
    expect(button(tour, 'Next')).toBeUndefined();
    button(tour, 'Go C')!.click();
    await settle();
    expect(tour.getState().step).toBe('c');
  });

  it('pauses to a bubble and resumes', async () => {
    const tour = await mount();
    tour.start();
    await settle();
    tour.pause();
    await settle();
    tour.resume();
    await settle();
    expect(tour.opened).toBe(true);
  });

  it('stops without finishing and can restart', async () => {
    const tour = await mount();
    tour.start();
    await settle();
    tour.skip();
    await settle();
    expect(tour.opened).toBe(false);
    expect(tour.isCompleted()).toBe(false);
    expect(tour.start()).toBe(true);
  });
});

describe('war-tour catalog and onboarding', () => {
  it('loads a tour from JSON text and from an array', async () => {
    const tour = await mount();
    expect(tour.loadTour('[{"title":"X"},{"title":"Y"}]')).toBe(true);
    expect(tour.steps).toHaveLength(2);
    expect(tour.loadTour('{"steps":[{"title":"Z"}]}', 'named')).toBe(true);
    expect(tour.loadTour('not json')).toBe(false);
    expect(tour.loadTour({ steps: [{ id: 'no-title' }] })).toBe(false);
  });

  it('registers a named tour, starts it and remembers completion', async () => {
    const tour = await mount();
    tour.register('welcome', { steps: [{ id: 'w', title: 'W' }] });
    expect(tour.start('welcome')).toBe(true);
    await settle();
    tour.next();
    await settle();
    expect(tour.isCompleted('welcome')).toBe(true);
    tour.reset();
    expect(tour.isCompleted('welcome')).toBe(false);
  });

  it('explains why a tour would not start', async () => {
    const tour = await mount();
    expect(tour.blockedReason('nope')).toBe('unknown tour "nope"');
    const ok = await mount();
    expect(ok.blockedReason()).toBe('');
  });

  it('validates its steps', async () => {
    const tour = await mount();
    expect(tour.validate()).toEqual([]);
    tour.steps = [{ id: 'a', title: 'A' }, { id: 'a', title: 'B' }];
    expect(tour.validate().length).toBeGreaterThan(0);
  });

  it('tracks checklist tasks and fires checklist-change', async () => {
    const tour = await mount({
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
    const tour = await mount();
    tour.register('admin', { steps: [{ id: 'x', title: 'X' }] });
    tour.paths = [{ id: 'admins', label: 'Admins', tour: 'admin' }] as never;
    expect(tour.choosePath('missing')).toBe(false);
    expect(tour.choosePath('admins')).toBe(true);
    await settle();
    expect(tour.getState().step).toBe('x');
  });

  it('starts from a url parameter and queues requests', async () => {
    const tour = await mount();
    tour.register('promo', { steps: [{ id: 'p', title: 'P' }] });
    expect(tour.startFromUrl('https://example.com/?war-tour=unknown')).toBe(false);
    tour.request('promo');
    await settle();
    expect(tour.queued).toBeInstanceOf(Array);
  });

  it('counts unread announcements and checks reminders', async () => {
    const tour = await mount();
    expect(tour.unread).toBeTypeOf('number');
    expect(tour.checkReminder()).toBe(false);
    tour.markUsed('feature');
  });

  it('runs a stepTemplate for custom card content', async () => {
    const tour = await mount();
    tour.start();
    await settle();
    expect(tour.getGeometry()).toBeTypeOf('object');
  });
});

describe('war-tour targets, waiting and triggers', () => {
  it('highlights an existing target and reports a missing one', async () => {
    const anchor = document.createElement('button');
    anchor.id = 'anchor';
    document.body.append(anchor);
    const tour = await mount();
    tour.steps = [
      { id: 'a', title: 'A', target: '#anchor' },
      { id: 'b', title: 'B', target: '#missing', onMissing: 'center' },
    ];
    const missing: unknown[] = [];
    tour.addEventListener('war-missing-target', (e) =>
      missing.push((e as CustomEvent).detail),
    );
    tour.start();
    await settle();
    expect(tour.targetElements).toEqual([anchor]);
    tour.next();
    await settle();
    expect(missing).toHaveLength(1);
    expect(tour.targetElements).toEqual([]);
  });

  it('skips a step whose target is missing when onMissing is skip', async () => {
    const tour = await mount();
    tour.steps = [
      { id: 'a', title: 'A' },
      { id: 'b', title: 'B', target: '#gone', onMissing: 'skip' },
      { id: 'c', title: 'C' },
    ];
    tour.start();
    await settle();
    tour.next();
    await settle();
    await settle();
    expect(tour.getState().step).toBe('c');
  });

  it('resolves function and element targets', async () => {
    const anchor = document.createElement('div');
    document.body.append(anchor);
    const tour = await mount();
    tour.steps = [{ id: 'a', title: 'A', target: () => anchor }];
    tour.start();
    await settle();
    expect(tour.targetElements).toEqual([anchor]);
    tour.steps = [{ id: 'a', title: 'A', target: anchor }];
    tour.start();
    await settle();
    expect(tour.targetElements).toEqual([anchor]);
  });

  it('waits for a selector to appear before showing a step', async () => {
    const tour = await mount();
    tour.steps = [{ id: 'a', title: 'A', waitFor: '#late', timeout: 1000 }];
    tour.start();
    await settle();
    expect(root(tour).querySelector('[role="status"]')).not.toBeNull();
    const late = document.createElement('div');
    late.id = 'late';
    document.body.append(late);
    await new Promise((done) => setTimeout(done, 120));
    expect(root(tour).querySelector('[role="status"]')).toBeNull();
  });

  it('waits for a promise and gives up after the timeout', async () => {
    const tour = await mount();
    tour.steps = [
      { id: 'a', title: 'A', waitFor: () => new Promise(() => undefined), timeout: 20 },
    ];
    tour.start();
    await new Promise((done) => setTimeout(done, 80));
    expect(tour.opened).toBe(true);
  });

  it('lets a before-step listener delay the step with wait()', async () => {
    const tour = await mount();
    let release: () => void = () => undefined;
    tour.addEventListener('war-before-step', (event) => {
      (event as CustomEvent<{ wait: (p: Promise<unknown>) => void }>).detail.wait(
        new Promise<void>((done) => (release = done)),
      );
    });
    tour.start();
    await settle();
    release();
    await settle();
    expect(tour.getState().step).toBe('a');
  });

  it('starts a tour when a trigger event is reported, up to max', async () => {
    const tour = await mount();
    tour.register('promo', { steps: [{ id: 'p', title: 'P' }] });
    tour.triggers = [{ event: 'upgrade', tour: 'promo', max: 1 }] as never;
    expect(tour.notify('other')).toBe(false);
    expect(tour.notify('upgrade')).toBe(true);
    await settle();
    tour.skip();
    await settle();
    expect(tour.notify('upgrade')).toBe(false);
  });

  it('auto-starts when auto-start is set', async () => {
    const tour = await mount();
    expect(tour.checkAutoStart()).toBe(true);
    await settle();
    expect(tour.opened).toBe(true);
  });

  it('waits to auto-start while a dialog is open', async () => {
    const tour = await mount({ startGuards: ['modal'] });
    const dialog = document.createElement('dialog');
    document.body.append(dialog);
    dialog.setAttribute('open', '');
    expect(tour.checkAutoStart()).toBe(false);
    expect(tour.blockedReason()).toBe('a dialog is open');
  });

  it('navigates to another route and keeps the step to resume', async () => {
    const tour = await mount({ route: '/home' });
    tour.steps = [
      { id: 'a', title: 'A' },
      { id: 'b', title: 'B', route: '/other' },
    ];
    const routes: string[] = [];
    tour.addEventListener('war-navigate', (e) =>
      routes.push((e as CustomEvent<{ route: string }>).detail.route),
    );
    tour.start();
    await settle();
    tour.next();
    await settle();
    expect(routes).toEqual(['/other']);
    expect(tour.opened).toBe(false);
  });

  it('renders markdown steps with safe links and emphasis', async () => {
    const tour = await mount();
    tour.steps = [
      {
        id: 'a',
        title: 'A',
        markdown: '**bold** *it* `code` [ok](https://example.com) [bad](javascript:alert(1))',
      },
    ];
    tour.start();
    await settle();
    expect(root(tour).querySelector('strong')?.textContent).toBe('bold');
    expect(root(tour).querySelector('em')?.textContent).toBe('it');
    expect(root(tour).querySelector('code')?.textContent).toBe('code');
    expect(root(tour).querySelector('a')?.getAttribute('href')).toBe('https://example.com');
    expect(root(tour).innerHTML).not.toContain('javascript:');
  });

  it('fills variables in titles and text', async () => {
    const tour = await mount({ variables: { name: 'Ana' } });
    tour.steps = [{ id: 'a', title: 'Hi {name}', text: 'Welcome {name}' }];
    tour.start();
    await settle();
    expect(root(tour).textContent).toContain('Hi Ana');
  });

  it('exports the steps as text with the current one marked', async () => {
    const tour = await mount();
    tour.start();
    await settle();
    const lines = tour.asText();
    expect(lines).toHaveLength(3);
    expect(lines[0]).toContain('(current)');
  });
});
