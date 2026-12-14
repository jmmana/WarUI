import { afterEach, describe, expect, it } from 'vitest';
import './war-toaster.js';
import type { WarToaster } from './war-toaster.js';

describe('toaster portal', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });
  const make = () => {
    const root = document.createElement('div');
    root.id = 'mf-overlays';
    const host = document.createElement('section');
    document.body.append(root, host);
    const toaster = document.createElement('war-toaster') as WarToaster;
    return { root, host, toaster };
  };
  it('moves the region into a selector target and emits portal-mounted', () => {
    const { root, host, toaster } = make();
    toaster.portalTarget = '#mf-overlays';
    let mounted = false;
    document.addEventListener(
      'war-toaster-portal-mounted',
      () => (mounted = true),
      { once: true },
    );
    host.append(toaster);
    expect(toaster.parentNode).toBe(root);
    expect(mounted).toBe(true);
  });
  it('accepts a function and falls back to body when unresolved', () => {
    const { root, host, toaster } = make();
    toaster.portalTarget = () => root;
    host.append(toaster);
    expect(toaster.parentNode).toBe(root);
    const other = document.createElement('war-toaster') as WarToaster;
    other.portalTarget = '#missing';
    host.append(other);
    expect(other.parentNode).toBe(document.body);
  });
  it('stays inline with disablePortal', () => {
    const { host, toaster } = make();
    toaster.portalTarget = '#mf-overlays';
    toaster.disablePortal = true;
    host.append(toaster);
    expect(toaster.parentNode).toBe(host);
  });
});
