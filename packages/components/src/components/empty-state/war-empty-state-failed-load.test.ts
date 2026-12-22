import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarEmptyState } from './war-empty-state.js';

const original = { ...WarEmptyState.features };

/** Gives the guidance feature a fresh entry with a controlled load. */
function stubLoad(load: () => Promise<object>) {
  WarEmptyState.features.guidance = { ...original.guidance, load } as never;
}

const offline = () => Promise.reject(new Error('offline'));
const settle = () => new Promise((done) => setTimeout(done, 10));

function mount(props: Partial<WarEmptyState>) {
  const element = Object.assign(new WarEmptyState(), props);
  document.body.append(element);
  return element;
}

const notice = (element: WarEmptyState) =>
  element.shadowRoot!.querySelector('.guidance [role="alert"]');
const retry = (element: WarEmptyState) =>
  notice(element)?.querySelector('button');

afterEach(() => document.body.replaceChildren());

describe('war-empty-state without the guidance chunk', () => {
  it('shows no notice when no guidance was asked for', async () => {
    stubLoad(offline);
    const element = mount({});
    await settle();
    expect(notice(element)).toBeNull();
  });

  it('shows no notice while the load is pending', async () => {
    let resolve!: (module: object) => void;
    stubLoad(() => new Promise((done) => (resolve = done)));
    const element = mount({ support: 'Contact us' });
    await settle();
    expect(notice(element)).toBeNull();
    resolve(await original.guidance.load());
    await element.updateComplete;
    expect(element.shadowRoot!.textContent).toContain('Contact us');
    expect(notice(element)).toBeNull();
  });

  it('shows Retry after each failure and loads on the next one', async () => {
    const load = vi.fn<() => Promise<object>>(offline);
    stubLoad(load);
    const element = mount({ support: 'Contact us' });
    await vi.waitFor(() => expect(retry(element)).toBeTruthy());
    retry(element)!.click();
    await vi.waitFor(() => expect(load).toHaveBeenCalledTimes(2));
    await vi.waitFor(() => expect(retry(element)).toBeTruthy());
    await settle();
    expect(load).toHaveBeenCalledTimes(2);
    load.mockImplementation(original.guidance.load);
    retry(element)!.click();
    await vi.waitFor(() =>
      expect(element.shadowRoot!.textContent).toContain('Contact us'),
    );
    expect(notice(element)).toBeNull();
  });
});
