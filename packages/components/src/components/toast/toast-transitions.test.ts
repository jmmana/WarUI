import { afterEach, describe, expect, it } from 'vitest';
import { configureWarToast } from './toast-warnings.js';
import {
  findLayoutProperties,
  listToastTransitions,
  registerToastTransition,
  resolveToastKeyframes,
  unregisterToastTransition,
} from './toast-transitions.js';

describe('custom transitions', () => {
  afterEach(() => {
    unregisterToastTransition('tilt');
    configureWarToast({ warnings: 'console' });
  });
  it('resolves enter, exit and a fade-only reduced fallback with direction', () => {
    registerToastTransition('tilt', {
      enter: (direction) => [
        {
          transform: `rotateX(${direction === 'up' ? -30 : 30}deg)`,
          opacity: 0,
        },
        { transform: 'none', opacity: 1 },
      ],
      exit: [{ opacity: 1 }, { opacity: 0 }],
    });
    expect(listToastTransitions()).toContain('tilt');
    expect(
      resolveToastKeyframes('tilt', 'enter', 'up', false)?.[0],
    ).toMatchObject({
      transform: 'rotateX(-30deg)',
    });
    expect(
      resolveToastKeyframes('tilt', 'enter', 'down', false)?.[0],
    ).toMatchObject({
      transform: 'rotateX(30deg)',
    });
    expect(resolveToastKeyframes('tilt', 'enter', 'up', true)).toEqual([
      { opacity: 0 },
      { opacity: 1 },
    ]);
  });
  it('warns about layout properties', () => {
    const codes: string[] = [];
    configureWarToast({ warnings: (warning) => codes.push(warning.code) });
    expect(findLayoutProperties([{ width: '0px' }, { opacity: 1 }])).toEqual([
      'width',
    ]);
    registerToastTransition('tilt', {
      enter: [{ height: '0px' }, { height: '10px' }],
      exit: [{ opacity: 1 }, { opacity: 0 }],
    });
    expect(codes).toEqual(['WT-W014']);
  });
});
