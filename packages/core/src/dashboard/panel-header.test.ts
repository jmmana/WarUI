import { describe, expect, it } from 'vitest';
import { renderPanelHeader, resolvePanelHeader } from './panel-header.js';

const noWarn = () => undefined;

describe('DASH-A02-F06 panel header', () => {
  it('renders the title in an h2 by default and labels the panel by it', () => {
    const { element, model } = renderPanelHeader(document, { id: 'p1', title: 'Sales' }, noWarn);
    const heading = element?.querySelector('h2');
    expect(heading?.textContent).toBe('Sales');
    expect(heading?.id).toBe('p1-title');
    expect(model.aria).toEqual({ 'aria-labelledby': 'p1-title' });
  });

  it('honours headingLevel and falls back to 2 for invalid values', () => {
    const level = (headingLevel: number) =>
      renderPanelHeader(document, { id: 'p', title: 'T', headingLevel }, noWarn).element?.querySelector(
        'h1,h2,h3,h4,h5,h6',
      )?.tagName;
    expect(level(3)).toBe('H3');
    expect(level(9)).toBe('H2');
    expect(level(0)).toBe('H2');
  });

  it('renders HTML in the title as text', () => {
    const evil = '<img src=x onerror=alert(1)><script>alert(2)</script>';
    const { element } = renderPanelHeader(
      document,
      { id: 'p', title: evil, subtitle: evil },
      noWarn,
    );
    expect(element?.querySelector('img')).toBeNull();
    expect(element?.querySelector('script')).toBeNull();
    expect(element?.querySelector('h2')?.textContent).toBe(evil);
    expect(element?.querySelector('p')?.textContent).toBe(evil);
  });

  it('replaces built-in fields entirely with a custom slot', () => {
    const custom = document.createElement('div');
    custom.textContent = 'tabs';
    const { element, model } = renderPanelHeader(
      document,
      { id: 'p', title: 'Sales', subtitle: 'x', icon: 'data:,', slotContent: [custom] },
      noWarn,
    );
    expect(element?.querySelector('h2')).toBeNull();
    expect(element?.querySelector('img')).toBeNull();
    expect(element?.querySelector('p')).toBeNull();
    expect(element?.textContent).toBe('tabs');
    expect(model.aria).toEqual({ 'aria-label': 'Sales' });
  });

  it('keeps an accessible name when the header is hidden', () => {
    const { element, model } = renderPanelHeader(
      document,
      { id: 'p', title: 'Sales', showHeader: false },
      noWarn,
    );
    expect(element).toBeNull();
    expect(model.aria).toEqual({ 'aria-label': 'Sales' });
  });

  it('warns and renders an empty header for an empty custom slot', () => {
    const warnings: string[] = [];
    const { element } = renderPanelHeader(
      document,
      { id: 'p', title: 'Sales', slotContent: [] },
      (m) => warnings.push(m),
    );
    expect(element?.childNodes).toHaveLength(0);
    expect(warnings).toHaveLength(1);
  });

  it('marks the icon decorative unless iconLabel is given', () => {
    const decorative = renderPanelHeader(document, { id: 'p', title: 'T', icon: 'data:,' }, noWarn)
      .element?.querySelector('img');
    expect(decorative?.getAttribute('aria-hidden')).toBe('true');
    expect(decorative?.getAttribute('alt')).toBe('');
    const labelled = renderPanelHeader(
      document,
      { id: 'p', title: 'T', icon: 'data:,', iconLabel: 'Revenue' },
      noWarn,
    ).element?.querySelector('img');
    expect(labelled?.getAttribute('aria-hidden')).toBeNull();
    expect(labelled?.getAttribute('alt')).toBe('Revenue');
  });

  it('removes the icon when it fails to load', () => {
    const { element } = renderPanelHeader(
      document,
      { id: 'p', title: 'T', icon: 'missing.png' },
      noWarn,
    );
    const img = element?.querySelector('img');
    expect(img).not.toBeNull();
    img?.dispatchEvent(new Event('error'));
    expect(element?.querySelector('img')).toBeNull();
  });

  it('truncates long titles with an ellipsis and a full-text tooltip', () => {
    const long = 'A very long panel title '.repeat(10);
    const heading = renderPanelHeader(document, { id: 'p', title: long }, noWarn).element?.querySelector(
      'h2',
    );
    expect(heading?.getAttribute('title')).toBe(long);
    expect(heading?.style.textOverflow).toBe('ellipsis');
  });

  it('treats an empty title as absent', () => {
    const model = resolvePanelHeader({ id: 'p', title: '' });
    expect(model.title).toBeUndefined();
    expect(model.aria).toEqual({});
  });
});