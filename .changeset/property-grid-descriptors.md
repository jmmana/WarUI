---
'@warlockcode/warui': minor
'@warlockcode/warui-core': patch
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

`war-property-grid` descriptors: a list form with `key`, `selectedObject`, named editors (`slider`, `combo`, `registerEditor`), category options and methods, `categoryOrder` and `sortMode`, `visible` with `showHiddenProperties`, `readOnlyWhen` with `readOnlyReason`, and `key`, `oldValue` and `newValue` in `war-value-change`.

Behaviour changes: a type without an editor is read-only, read-only editors keep the focus and use `aria-readonly`, and `setValue` and `setProperty` refuse a read-only property.

Descriptor details: a focus-following help panel (`showHelpPanel`, `helpPanelPosition`, `descriptionFormat`, `descriptionRenderer`, `showDescriptionTooltips`), `children`, `summary` and `expanded` for objects, `itemDescriptor`, `itemLabel`, `minItems`, `maxItems` and `uniqueItems` for arrays, with their row and item events, `include`, `exclude`, `labelStrategy` and `categoryStrategy` inference rules, `descriptorOverrides`, and the `WarProperty`, `WarCategory`, `WarHidden` and `WarConstraints` decorators with `descriptorSource`.

Behaviour change: reading texts as colours or dates is now asked for with `inferenceRules.semanticStrings`.

Descriptor sources: a JSON Schema (`schema`, `getSchemaDescriptors`), merged with explicit, decorated and inferred descriptors by `sourcePrecedence`; diagnostics with stable codes (`validateDescriptors`, `war-descriptor-diagnostics`, an overlay and `strictDescriptors`); `setDescriptors`, `patchDescriptor`, `addDescriptor`, `removeDescriptor`, `beginUpdate` and `endUpdate`; and translation keys through `translateText`, with `locale` setting the language and direction.

`inheritMetadata` for decorated class hierarchies, and `descriptor.meta`, typed with `WarPropertyDescriptor<Meta>`, merged by `metaMergeStrategy` and passed to editors and `war-value-change`.

`exportDescriptors`, `exportAsJsonSchema` and `importDescriptors`, and `getDescriptorProvenance` with an inspector; both are separate imports.

`constraints` and `defaultValue` as functions of the object, with `dependsOn` and `war-metadata-recomputed`.

Metadata that arrives later: `descriptorProviders` with `progressiveDescriptors`, `loadingTemplate` and `retryDescriptorLoad`, and `descriptor.optionsProvider` with `cacheOptions` and `invalidateOptions`; a failure fires `war-descriptor-load-error`.

JSON Schema composition: local `$ref` and `$defs`, `allOf`, `oneOf` and `anyOf` with a selector and `war-variant-change`, `if`/`then`/`else`, `maxRefDepth` and `refResolver`.
