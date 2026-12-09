// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { blazorSampleExample } from './blazor-sample-example.js';

describe('blazorSampleExample', () => {
  it('shows the code of the real sample and says it does not run here', async () => {
    const example = blazorSampleExample({
      featureId: 'ANCH-A08-F05',
      component: 'WarAnchor',
      section: 'Anchor',
      element: 'war-anchor',
      binding: '@bind-Value',
    });
    const target = document.createElement('div');
    await example.render(target, {});

    expect(example.sources.blazor).toContain('@bind-Value="section"');
    expect(target.textContent).toContain('does not run on this page');
  });

  it('shows the carousel binding and the C# navigation', () => {
    const example = blazorSampleExample({
      featureId: 'CARO-A10-F07',
      component: 'WarCarousel',
      section: 'Carousel',
      element: 'war-carousel',
      binding: '@bind-ActiveIndex',
    });
    expect(example.sources.blazor).toContain('@bind-ActiveIndex="slide"');
    expect(example.sources.blazor).toContain('GoToThird');
  });
});
