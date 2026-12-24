import manifest from '@warlockcode/warui/custom-elements.json';
import { analyzeFixture } from '../../../../tools/wrapper-gen/fixture-manifest.ts';
import dataViewReference from './data-view-reference/reference.json';
import fixture from '../../../../packages/components/fixtures/war-fixture.ts?raw';

interface Declaration {
  tagName?: string;
  members?: {
    name: string;
    kind: string;
    static?: boolean;
    privacy?: string;
    type?: { text?: string };
  }[];
  attributes?: Entry[];
  events?: Entry[];
  slots?: Entry[];
  cssParts?: Entry[];
  cssProperties?: Entry[];
}

interface Entry {
  name: string;
  description?: string;
  type?: { text?: string };
}

interface Manifest {
  modules: { declarations?: Declaration[] }[];
}

const KINDS = {
  option: 'Property',
  method: 'Method',
  event: 'Event',
  part: 'CSS part',
} as const;

/** The data view has a fuller reference, read from its typed source. */
function dataViewRows() {
  return dataViewReference.map((entry) => {
    const facts = [`Since ${entry.since}.`];
    if ('default' in entry) facts.push(`Default ${entry.default}.`);
    return {
      kind: KINDS[entry.kind as keyof typeof KINDS],
      name: entry.name,
      type: entry.type,
      description: `${entry.description} ${facts.join(' ')}`,
    };
  });
}

export function apiRows(tag: string | undefined) {
  if (!tag) return [];
  const source = tag === 'war-fixture' ? analyzeFixture(fixture) : manifest;
  const declaration = (source as Manifest).modules
    .flatMap((module) => module.declarations ?? [])
    .find((entry) => entry.tagName === tag);
  if (!declaration) return [];
  const isDataView = tag === 'war-data-view';
  const groups: [string, Entry[] | undefined][] = [
    [
      'Property',
      declaration.members?.filter(
        (member) =>
          member.kind === 'field' &&
          !member.static &&
          member.privacy !== 'private' &&
          member.privacy !== 'protected',
      ),
    ],
    ['Attribute', declaration.attributes],
    ['Event', declaration.events],
    ['Slot', declaration.slots],
    ['CSS part', declaration.cssParts],
    ['CSS property', declaration.cssProperties],
  ];
  const rows = groups
    .filter(
      ([kind]) => !(isDataView && /^(Property|Event|CSS part)$/.test(kind)),
    )
    .flatMap(([kind, entries]) =>
      (entries ?? []).map((entry) => ({
        kind,
        name: entry.name || '(default)',
        type: entry.type?.text,
        description: entry.description,
      })),
    );
  return isDataView ? [...dataViewRows(), ...rows] : rows;
}
