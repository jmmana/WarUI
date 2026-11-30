import { expect, test } from 'vitest';
import {
  applyDrawerLayout,
  DEFAULT_DRAWER_SIZE,
  drawerLayout,
  resolveDrawerSide,
  resolveDrawerSize,
} from './drawer.js';

test('resolveDrawerSide accepts the four edges and defaults to right', () => {
  for (const side of ['left', 'right', 'top', 'bottom'])
    expect(resolveDrawerSide(side)).toBe(side);
  expect(resolveDrawerSide('center')).toBe('right');
  expect(resolveDrawerSide(undefined)).toBe('right');
});

test('resolveDrawerSize accepts CSS lengths and rejects everything else', () => {
  expect(resolveDrawerSize('420px')).toBe('420px');
  expect(resolveDrawerSize(' 50% ')).toBe('50%');
  expect(resolveDrawerSize('32.5rem')).toBe('32.5rem');
  expect(resolveDrawerSize('calc(100vw - 2rem)')).toBe('calc(100vw - 2rem)');
  expect(resolveDrawerSize('wide')).toBe(DEFAULT_DRAWER_SIZE);
  expect(resolveDrawerSize('10px; color: red')).toBe(DEFAULT_DRAWER_SIZE);
  expect(resolveDrawerSize('')).toBe(DEFAULT_DRAWER_SIZE);
  expect(resolveDrawerSize(null)).toBe(DEFAULT_DRAWER_SIZE);
});

test('left and right drawers use the size as width and attach to their edge', () => {
  const right = drawerLayout('right', '420px');
  expect(right.styles).toMatchObject({
    right: '0',
    left: 'auto',
    top: '0',
    bottom: '0',
    width: 'min(420px, 100vw)',
    height: '100dvh',
  });
  expect(right.from).toBe('translateX(100%)');
  const left = drawerLayout('left', '20rem');
  expect(left.styles).toMatchObject({ left: '0', right: 'auto' });
  expect(left.from).toBe('translateX(-100%)');
});

test('top and bottom drawers use the size as height and attach to their edge', () => {
  const top = drawerLayout('top', '300px');
  expect(top.styles).toMatchObject({
    top: '0',
    bottom: 'auto',
    left: '0',
    right: '0',
    width: '100vw',
    height: 'min(300px, 100dvh)',
  });
  expect(top.from).toBe('translateY(-100%)');
  const bottom = drawerLayout('bottom', '300px');
  expect(bottom.styles).toMatchObject({ bottom: '0', top: 'auto' });
  expect(bottom.from).toBe('translateY(100%)');
});

test('drawers never exceed the viewport', () => {
  for (const side of ['left', 'right', 'top', 'bottom'] as const) {
    const { styles } = drawerLayout(side, '9999px');
    expect(styles.maxWidth).toBe('100vw');
    expect(styles.maxHeight).toBe('100dvh');
  }
});

test('applyDrawerLayout records the side and slide-in origin on the panel', () => {
  const panel = document.createElement('section');
  expect(applyDrawerLayout(panel, 'bottom', '320px')).toBe('bottom');
  expect(panel.dataset.drawerSide).toBe('bottom');
  expect(panel.style.getPropertyValue('--war-drawer-from')).toBe(
    'translateY(100%)',
  );
  expect(applyDrawerLayout(panel, 'nope', 'nope')).toBe('right');
  expect(panel.dataset.drawerSide).toBe('right');
});