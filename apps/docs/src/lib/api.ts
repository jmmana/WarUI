import manifest from '@warlockcode/warui/custom-elements.json';
import { analyzeFixture } from '../../../../tools/wrapper-gen/fixture-manifest.ts';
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

export function apiRows(tag: string | undefined) {
  if (!tag) return [];
  const source = tag === 'war-fixture' ? analyzeFixture(fixture) : manifest;
  const declaration = (source as Manifest).modules
    .flatMap((module) => module.declarations ?? [])
    .find((entry) => entry.tagName === tag);
  if (!declaration) return [];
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
  return groups.flatMap(([kind, entries]) =>
    (entries ?? []).map((entry) => ({
      kind,
      name: entry.name || '(default)',
      type: entry.type?.text,
      description: entry.description,
    })),
  );
}
