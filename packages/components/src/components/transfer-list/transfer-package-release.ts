/** Gets transfer license banner. */
export const getTransferLicenseBanner = (version: string): string =>
  `/*! @warlockcode/warui transfer-list v${version} | SPDX-License-Identifier: Apache-2.0 */`;

/** Gets transfer has banner. */
export const getTransferHasBanner = (code: string): boolean =>
  /^\/\*![^]*SPDX-License-Identifier: Apache-2\.0/.test(code);


export type TransferApiReport = Record<string, string>;

/** Members removed or whose signature changed are breaking. */
export function getTransferApiDiff(
  prev: TransferApiReport,
  next: TransferApiReport,
): { breaking: string[]; added: string[] } {
  return {
    breaking: Object.keys(prev).filter(
      (k) => next[k] === undefined || next[k] !== prev[k],
    ),
    added: Object.keys(next).filter((k) => prev[k] === undefined),
  };
}

const parse = (v: string): [number, number, number] => {
  const [a = 0, b = 0, c = 0] = v.split('.').map(Number);
  return [a, b, c];
};

/** Gets transfer semver gate. */
export function getTransferSemverGate(
  prev: string,
  next: string,
  diff: { breaking: string[] },
): boolean {
  return diff.breaking.length === 0 || parse(next)[0] > parse(prev)[0];
}

export interface TransferDeprecation {
  name: string;
  since: string;
  removeIn: string;
  replacement?: string;
}

/** Gets transfer can remove. */
export function getTransferCanRemove(
  dep: TransferDeprecation,
  version: string,
): boolean {
  const [sm, sn] = parse(dep.since);
  const [vm, vn] = parse(version);
  const [rm] = parse(dep.removeIn);
  return vm >= rm && (vm > sm || vn > sn);
}

/** Deprecation registry per instance; each name warns once. */
export function createTransferDeprecations(
  aliases: Record<string, string>,
  warn: (m: string) => void = (m) => console.warn(m),
) {
  const warned = new Set<string>();
  return {
    resolve(name: string): string {
      const to = aliases[name];
      if (to !== undefined && !warned.has(name)) {
        warned.add(name);
        warn(`war-transfer-list: "${name}" is deprecated, use "${to}"`);
      }
      return to ?? name;
    },
  };
}
