import { describe, expect, it } from 'vitest';
import {
  warResizableBoxApiSymbols,
  warResizableBoxDependencyAudit,
  warResizableBoxGenerateCode,
  warResizableBoxLayoutShift,
  warResizableBoxNetworkAudit,
  warResizableBoxServerSize,
} from './resizable-box-docs.js';
import './war-resizable-box.js';

describe('RESI-A08-F06 SSR size reservation', () => {
  it('reserves the final size and reports zero shift when unchanged', () => {
    expect(
      warResizableBoxServerSize({ width: 100, minWidth: 150, height: 80 }),
    ).toEqual({ width: 150, height: 80 });
    const r = { x: 0, y: 0, width: 150, height: 80 };
    expect(warResizableBoxLayoutShift(r, r, { width: 1000, height: 800 })).toBe(
      0,
    );
    expect(
      warResizableBoxLayoutShift(
        r,
        { ...r, height: 400 },
        { width: 1000, height: 800 },
      ),
    ).toBeGreaterThan(0);
  });
});
describe('RESI-A08-F09 manifest explorer', () => {
  const manifest = {
    modules: [
      {
        declarations: [
          {
            tagName: 'war-resizable-box',
            members: [
              { kind: 'field', name: 'minWidth', type: { text: 'number' } },
              { kind: 'method', name: 'resetSize' },
            ],
            events: [{ name: 'war-resize' }],
            cssParts: [{ name: 'handle' }],
            cssProperties: [{ name: '--war-resizable-box-border' }],
          },
        ],
      },
    ],
  };
  it('groups and filters symbols', () => {
    expect(warResizableBoxApiSymbols(manifest)).toHaveLength(5);
    expect(
      warResizableBoxApiSymbols(manifest, 'resiz')
        .map((s) => s.group)
        .sort(),
    ).toEqual(['CSS Tokens', 'Events']);
    expect(warResizableBoxApiSymbols(manifest, '', 'x-y')).toEqual([]);
  });
});
describe('RESI-A08-F10 dependency audit', () => {
  it('separates workspace packages from third-party ones', () => {
    const a = warResizableBoxDependencyAudit({
      dependencies: { lit: '3', '@warlockcode/warui-core': 'workspace:*' },
      license: 'Apache-2.0',
      sideEffects: ['./x.js'],
    });
    expect(a).toEqual({
      runtime: ['lit', '@warlockcode/warui-core'],
      thirdParty: ['lit'],
      license: 'Apache-2.0',
      treeShakeable: true,
    });
  });
});
describe('RESI-A09-F08 network audit', () => {
  it('counts requests and restores globals; resizing makes none', async () => {
    const calls: string[] = [];
    const scope = {
      fetch: (u: string) => {
        calls.push(u);
        return Promise.resolve();
      },
      navigator: { sendBeacon: () => true },
    };
    const original = scope.fetch;
    const quiet = await warResizableBoxNetworkAudit(scope, () => undefined);
    expect(quiet.requests).toBe(0);
    const loud = await warResizableBoxNetworkAudit(scope, () =>
      scope.fetch('x'),
    );
    expect(loud).toEqual({ requests: 1, channels: ['fetch'] });
    expect(scope.fetch).toBe(original);
    const box = document.createElement('war-resizable-box');
    document.body.append(box);
    await box.updateComplete;
    const resized = await warResizableBoxNetworkAudit(globalThis, () => {
      box.setSize(200, 120);
    });
    expect(resized.requests).toBe(0);
    box.remove();
  });
});
describe('RESI-A08-F11 owner document', () => {
  it('moves into another document and keeps working', async () => {
    const other = document.implementation.createHTMLDocument('popout');
    const box = document.createElement('war-resizable-box');
    document.body.append(box);
    await box.updateComplete;
    other.body.append(other.adoptNode(box));
    await box.updateComplete;
    expect(box.ownerDocument).toBe(other);
    box.setSize(210, 130);
    await box.updateComplete;
    expect(box.isConnected).toBe(true);
    box.remove();
  });
});
describe('RESI-A09-F09 code generator', () => {
  it('omits defaults and emits idiomatic syntax per framework', () => {
    const props = {
      variant: 'bordered',
      minWidth: 120,
      handles: 'e',
      disabled: true,
    };
    expect(warResizableBoxGenerateCode(props, 'html')).toBe(
      '<war-resizable-box min-width="120" handles="e" disabled>Content</war-resizable-box>',
    );
    expect(warResizableBoxGenerateCode(props, 'react')).toContain(
      'minWidth={120}',
    );
    expect(warResizableBoxGenerateCode(props, 'angular')).toContain(
      '[minWidth]="120"',
    );
    expect(warResizableBoxGenerateCode(props, 'vue')).toContain(
      ':min-width="120"',
    );
    expect(warResizableBoxGenerateCode(props, 'blazor')).toContain(
      'MinWidth="@120"',
    );
  });
});
