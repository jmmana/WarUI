// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { defineWarGrid, type WarGridElement } from './element.js';

describe('<war-grid> theme and density', () => {
  it('reflects density from the property and the attribute', () => {
    defineWarGrid();
    const element = document.createElement('war-grid') as WarGridElement;
    document.body.append(element);
    element.density = 'compact';
    expect(element.getAttribute('density')).toBe('compact');
    expect(element.dataset['warDensity']).toBe('compact');
    element.setAttribute('density', 'comfortable');
    expect(element.dataset['warDensity']).toBe('comfortable');
    element.removeAttribute('density');
    expect(element.dataset['warDensity']).toBeUndefined();
    element.remove();
  });
});
