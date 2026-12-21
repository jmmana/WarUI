import { mulberry32 as rng } from '../../base/reliability-kit.js';

export interface MockSourceOptions {
  size?: number;
  latency?: number;
  failRate?: number;
  failOn?: number[];
  seed?: number;
}


/** Creates mock transfer source. */
export function createMockTransferSource(o: MockSourceOptions = {}) {
  const size = o.size ?? 20;
  const rand = rng(o.seed ?? 1);
  const data = Array.from({ length: size }, (_, i) => ({
    key: i,
    label: `Item ${i} ${Math.floor(rand() * 1000)}`,
  }));
  const failRoll = rng((o.seed ?? 1) + 99);
  let calls = 0;
  const load = (): Promise<typeof data> =>
    new Promise((res, rej) => {
      const n = ++calls;
      setTimeout(
        () =>
          (o.failOn ?? []).includes(n) || failRoll() < (o.failRate ?? 0)
            ? rej(new Error('mock failure'))
            : res(data),
        o.latency ?? 0,
      );
    });
  return {
    data,
    load,
    retry: load,
    get calls() {
      return calls;
    },
  };
}

export const transferFixtures = {
  small: () => createMockTransferSource({ size: 5 }).data,
  large: () => createMockTransferSource({ size: 10000 }).data,
  unicode: () =>
    ['Ärger', 'İstanbul', '東京', 'مرحبا'].map((label, key) => ({
      key,
      label,
    })),
};


export interface TransferPropMeta {
  name: string;
  type: string;
}

/** Gets transfer prop schema. */
export function getTransferPropSchema(el: {
  constructor: unknown;
}): TransferPropMeta[] {
  const props = (
    el.constructor as { elementProperties: Map<string, { type?: unknown }> }
  ).elementProperties;
  return [...props.entries()]
    .filter(([n]) => !n.startsWith('_') && !n.startsWith('#'))
    .map(([name, o]) => ({
      name,
      type:
        (o.type as { name?: string } | undefined)?.name?.toLowerCase() ?? 'any',
    }));
}

/** Gets transfer example source. */
export function getTransferExampleSource(
  adapter: 'html' | 'react' | 'vue' | 'angular',
  props: Record<string, string | number | boolean>,
): string {
  const attrs = Object.entries(props)
    .map(([k, v]) => {
      const kebab = k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
      if (adapter === 'react')
        return typeof v === 'string' ? `${k}="${v}"` : `${k}={${String(v)}}`;
      return typeof v === 'boolean'
        ? v
          ? kebab
          : ''
        : `${kebab}="${String(v)}"`;
    })
    .filter(Boolean)
    .join(' ');
  return adapter === 'react'
    ? `<WarTransferList ${attrs} />`
    : `<war-transfer-list ${attrs}></war-transfer-list>`;
}
