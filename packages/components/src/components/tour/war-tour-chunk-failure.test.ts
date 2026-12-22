import { describe, expect, it } from 'vitest';
import { WarTour } from './war-tour.js';

describe('war-tour without the card chunk', () => {
  it('keeps showing the step text', async () => {
    WarTour.features.card.load = () => Promise.reject(new Error('offline'));
    const element = new WarTour();
    element.mode = 'inline';
    element.steps = [{ title: 'Hello', text: 'Read me' }];
    document.body.append(element);
    element.start();
    await element.updateComplete;
    await element.updateComplete;
    expect(element.shadowRoot!.textContent).toContain('Read me');
    element.remove();
  });
});
