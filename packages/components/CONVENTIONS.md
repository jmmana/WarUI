# WarUI component conventions

Extend `WarElement`. Its inherited styles use `--war-*` design tokens.
Import the themes package's `tokens.css` once at the application boundary.
Components use logical CSS properties. Read the effective direction rather
than assuming the element defines its own `dir`. Register cleanup callbacks
in `disposables` each time a component connects.

## Properties and events

Use camelCase JavaScript property names and kebab-case HTML attribute names.
Reflect only string and boolean state that belongs in markup. Set
`attribute: false` for objects, arrays and live state that should not be
written back into attributes. Use Lit reactive property declarations. With standard decorators, use `accessor`.

Use `emit('change', detail)` for a typed, bubbling, composed `war-change`
event. Pass `{ cancelable: true }` only for a notification sent before the
action. Check the return value and skip the action if a listener canceled it.

## Forms and labels

Apply `FormAssociatedMixin` to a `WarElement` subclass. The `value` attribute
sets `defaultValue`; the live `value` is submitted and resets to that default.
Use `effectivelyDisabled` for the rendered input to honor both the
control's disabled state and disabled fieldsets. Component implementations
use `setValidity` for required and other component-specific constraints.
Native label association is available via the element's `labels` property.
For labels within a shadow root, use `labelWithinShadowRoot` so IDs are
resolved within the same root as the labeled control.

`war-form` shows a message through a field's `errorText`, `errorMessage` or
`error` property. A field that also draws messages of its own adds
`setFormError(message)` (as `war-radio-group` does): it shows
that message instead of its own, and its own again after `''`.

Call `defineWarElement('name', Constructor)` from a registration entry
point. It returns the tag name and accepts an optional prefix or registry.
Registering the same constructor under the same tag is idempotent.

## Language and direction

Use `LocalizeController` for locale-sensitive messages and rendering. It
observes the host and document language and direction, and updates again when
the requested locale catalog finishes loading. Use logical CSS properties
such as `padding-inline` and `margin-block` for all layouts.

## Overlay layers

Use `OverlayController` with a connected anchor and panel. Use a native
`dialog` for modal layers. Popovers dismiss on outside pointer by default,
hints do not move focus, and dismissals affect the top layer first.
Consumers can veto `war-before-close` and observe `war-open` and `war-close`.
Use the available width/height variables to constrain custom panel styles.

## Core + features

A component is a small core plus features that load only when used. The
core class keeps every property declaration, so the API, attributes,
manifest and wrapper types do not change; only logic, CSS and messages move
to `<name>/features/<feature>.ts`.

```ts
static override features = {
  mask: {
    // Each property with the default its constructor gives it (undefined if none).
    props: { mask: '', maskType: 'pattern', maskTokens: undefined },
    load: () => import('./features/mask.js'),
  },
};
```

- Setting a listed property or attribute to a value other than its declared
  default loads the feature, once per class: from HTML, before
  `customElements.define`, right after `createElement`, or later. A loaded
  feature applies to every instance, which updates as if the feature's
  properties had just been set.
- The declared defaults must equal the constructor's values;
  `feature-defaults.test.ts` checks every component. The loader never
  inspects call stacks or builds extra instances, so it behaves the same in
  every browser and in minified bundles.
- A plain list (`props: ['mask', 'maskType']`) still works but only suits
  properties whose default is empty (`undefined`, `null`, `''`, `false`):
  any other default counts as a use and loads the feature up front.
- A feature module exports plain functions that take the host, plus optional
  `styles` (adopted by every shadow root of the class) and `render(host, ...)`.
  The core calls `this.feature<typeof Mask>('mask')?.fn(this)` (with
  `import type * as Mask`) and `this.renderFeature('mask', ...)`, which
  renders `nothing` until the feature has loaded.
- Code that must run when a property is set (setters, form value) stays in
  the core; a feature only needs to be ready before the next update.
- `updateComplete` waits for pending loads, so tests need no changes.
- `<name>/full.ts` imports the core and every feature synchronously with
  `provideFeatures`, for server rendering and preloading.
- A failed load warns in development mode (`setDevMode(true)`); the core
  keeps working. Components without `static features` behave as before.
- `pnpm size` counts only what an entry loads up front, not its features.
