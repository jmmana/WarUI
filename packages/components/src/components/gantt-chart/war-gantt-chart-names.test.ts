import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-gantt-chart.js';

afterEach(() => document.body.replaceChildren());

describe('war-gantt-chart accessible names', () => {
  it('starts the name of a row with the words drawn beside its bar', async () => {
    const element = document.createElement('war-gantt-chart');
    element.tasks = [
      {
        id: 'i',
        name: 'Interviews',
        start: '2027-03-01',
        duration: 4,
        category: 'research',
        assignees: ['Ana', 'Sam'],
      },
    ];
    document.body.append(element);
    const lane = () => element.shadowRoot!.querySelector('.lane');
    await vi.waitFor(() =>
      expect(element.shadowRoot!.querySelector('.note')).toBeTruthy(),
    );
    const drawn = lane()!.querySelector('[part="bar-label"]')!.textContent;
    const words = (text: string) => text.match(/\p{L}+/gu)!.join(' ');
    expect(words(lane()!.getAttribute('aria-label')!)).toContain(words(drawn));
  });

  it('gives the date header a name that is read', async () => {
    const element = document.createElement('war-gantt-chart');
    element.tasks = [{ id: 'a', name: 'A', start: '2027-03-01', duration: 1 }];
    document.body.append(element);
    await vi.waitFor(() =>
      expect(
        element.shadowRoot!.querySelector('.scale .hidden')!.textContent,
      ).toBe('Timeline'),
    );
  });
});
