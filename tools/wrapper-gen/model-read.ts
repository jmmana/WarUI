import { expandAliases } from './aliases.ts';
import type {
  Declaration,
  ElementModel,
  Field,
  Manifest,
  PropertyModel,
} from './model-types.ts';
import {
  objectValueTags,
  registrationOverrides,
  twoWayModels,
} from './model-two-way.ts';
import { isMappedValue } from './value-bindings.ts';

/** Turns a kebab-case tag into UpperCamelCase. */
export function upperCamel(name: string): string {
  return name.replace(/(?:^|-)([a-z])/g, (_all, letter: string) =>
    letter.toUpperCase(),
  );
}

/** Says whether the element takes part in forms. */
function isFormAssociated(declaration: Declaration, fields: Field[]): boolean {
  return (
    declaration.waruiFormAssociated === true ||
    fields.some(
      (field) =>
        field.name === 'formAssociated' &&
        field.static &&
        field.default === 'true',
    )
  );
}

/** Lists the public, writable properties of an element. */
function listWritableProperties(
  declaration: Declaration,
  fields: Field[],
): PropertyModel[] {
  return fields
    .filter(
      (field) =>
        field.kind === 'field' &&
        !field.static &&
        !field.readonly &&
        field.privacy !== 'private' &&
        field.privacy !== 'protected' &&
        /^[A-Za-z][\w]*$/.test(field.name),
    )
    .map((field) => ({
      name: field.name,
      type: expandAliases(field.type?.text ?? 'unknown'),
      attribute:
        field.attribute ??
        declaration.attributes?.find(
          (attribute) => (attribute.fieldName ?? attribute.name) === field.name,
        )?.name,
    }));
}

/** Lists the `war-*` events of an element that need a generated callback. */
function listCallbackEvents(
  declaration: Declaration,
  properties: PropertyModel[],
): ElementModel['events'] {
  return (
    (declaration.events ?? [])
      .filter((event) => event.name.startsWith('war-'))
      // An element that declares its own `on<Event>` callback property already calls it; a second event listener would clash.
      .filter(
        (event) =>
          !properties.some(
            (property) =>
              property.name === `on${upperCamel(event.name.slice(4))}`,
          ),
      )
      .map((event) => ({
        name: event.name,
        callback: `on${upperCamel(event.name.slice(4))}`,
        // An empty detail is `object`: lint rejects the `{}` type in the wrappers.
        type: expandAliases(event.type?.text ?? 'CustomEvent<unknown>').replace(/<\{\s*\}>/g, '<object>'),
      }))
  );
}

/** Builds the model of one declared element. */
function readElement(
  modulePath: string | undefined,
  declaration: Declaration,
  tag: string,
): ElementModel {
  const fields = declaration.members ?? [];
  const formAssociated =
    !objectValueTags.has(tag) && isFormAssociated(declaration, fields);
  const properties = listWritableProperties(declaration, fields);
  if (formAssociated && !properties.some((field) => field.name === 'value')) {
    properties.push({
      name: 'value',
      type: isMappedValue(tag) ? 'string[]' : 'string',
      attribute: undefined,
    });
  }
  return {
    name: upperCamel(tag),
    tag,
    ...(twoWayModels[tag] ? { model: twoWayModels[tag] } : {}),
    ...(modulePath?.startsWith('src/components/')
      ? {
          registration: `@warlockcode/warui/${registrationOverrides[tag] ?? modulePath.slice(4).replace(/\.ts$/, '')}`,
        }
      : {}),
    ...(tag === 'war-empty-state'
      ? {
          nativeModule:
            '@warlockcode/warui/components/empty-state/war-empty-state',
          eventMap: 'WarEmptyStateEventMap',
        }
      : {}),
    properties,
    slots: (declaration.slots ?? []).map((slot) => slot.name),
    events: listCallbackEvents(declaration, properties),
    formAssociated,
  };
}

/** Takes the public, writable API of each element from the CEM analyzer. */
export function readElements(manifest: Manifest): ElementModel[] {
  return manifest.modules.flatMap((module) =>
    (module.declarations ?? []).flatMap((declaration) => {
      const tag = declaration.tagName;
      if (!tag) return [];
      return [readElement(module.path, declaration, tag)];
    }),
  );
}
