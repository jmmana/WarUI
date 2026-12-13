import { describe, expect, it } from 'vitest';
import {
  gridIconNames,
  gridRegisterIconSet,
  gridResolveIcon,
  gridSanitizeSvg,
} from './icon-sets.js';

describe('icon sets', () => {
  it('lists nine names', () => expect(gridIconNames).toHaveLength(9));
  it('unknown falls back with warning', () => {
    const r = gridResolveIcon('nope');
    expect(r.warning).toContain('nope');
    expect(r.attrs.stroke).toBe('currentColor');
    expect(r.attrs['aria-hidden']).toBe('true');
  });
  it('sanitizes untrusted sets', () => {
    gridRegisterIconSet({
      name: 'ext',
      icons: { filter: '<path onclick="x()" d="M0"/><script>1</script>' },
    });
    expect(gridResolveIcon('filter', 'ext').markup).toBe('<path d="M0"/>');
    expect(gridSanitizeSvg('<use href="a"/>')).toBe('<use/>');
  });
});
