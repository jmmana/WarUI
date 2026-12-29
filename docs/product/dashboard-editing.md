# Edit mode of war-dashboard-layout

## Modes

`view` is the default: no resize handle is rendered, grips are not shown, headers keep the default cursor, `touch-action` is not restricted and text can be selected. `edit` (the `editable` attribute or `setMode('edit')`) adds the grip and the resize handles to every panel that may move or resize. Printing shows the panels as they are on screen.

`setMode` returns false when a `war-before-mode-change` listener cancels. `war-edit-mode-change` carries `editable`. Anything but `edit` means `view`; in development an unknown value is warned about once the dashboard has been editable.

A move or resize in progress is cancelled when the mode or a lock takes it away.

## Keyboard

| Keys | On a focused panel |
| --- | --- |
| Arrows, Home, End | move the focus between panels |
| Space or Enter, in edit mode | pick the panel up, or drop it |
| Arrows, while picked up | move it by `moveStep` cells, with the same collisions as the pointer |
| Shift and arrows, while picked up | resize it by `resizeStep` cells |
| Ctrl or Cmd with those | multiply the step by `acceleratorMultiplier` |
| Escape | put it back where it was picked up |
| Ctrl+Alt+E | switch between view and edit (`editShortcut`) |

What is announced, each a message key that `i18n` can override: `dashEditOn`, `dashEditOff`, `dashGrab`, `dashMoved`, `dashResized`, `dashDropped`, `dashCancelled`, `dashRejected` and `dashLocked` (also when a panel that may not move is picked up).

### Screen reader test plan

Not tested by a person. With NVDA on Firefox and Chrome, and VoiceOver on Safari:

1. Tab to the dashboard: the panel name, its position and how to move it are read.
2. Switch to edit mode: "Edit mode on" is read once.
3. Space, arrows, Space: pick up, each move and the drop are read.
4. Space, arrows, Escape: the return position is read.
5. Space on a locked or non-draggable panel: "is locked" is read and nothing moves.
6. With `announcer`: switching mode reads the panel and lock counts; a refused removal interrupts.
7. With `lockIndicator`: Tab to the mark of a locked panel reads why.

## What can be locked

| Flag on a panel | Move by the user | Resize by the user | Pushed by other panels | Changed by the API |
| --- | --- | --- | --- | --- |
| `draggable: false` | no | yes | yes | yes |
| `resizable: false` | yes | no | yes | yes |
| `locked: true` | no | no | yes | no |
| `static: true` | no | no | no | no |

A breakpoint with fewer columns still narrows a panel that is not resizable. Two static panels on the same cell: one is moved, with a development warning.

## Drag handles

A press on a header drags only from the grip or from an element marked `data-drag-handle`. Buttons, links, form fields, editable text and `[data-no-drag]` never drag, inside a handle too. `dragOptions.handle` and `dragOptions.cancel` add selectors of your own.

```html
<div slot="header-sales" data-drag-handle>Sales</div>
```

## Editing rules

The rules a page needs only sometimes are a separate module, so they cost nothing to the others.

```ts
import { createDashboardEditing } from '@warlockcode/warui/components/dashboard-layout/dashboard-editing';

const editing = createDashboardEditing(dashboard, {
  context: () => session.role,
  permissions: {
    canEdit: ({ context }) => context === 'admin',
    canMovePanel: ({ panel }) => panel!.id !== 'totals',
  },
  defaults: { resizable: false },
  beforeModeChange: ({ mode }) => mode === 'edit' || window.confirm('Leave edit mode?'),
  dropOnStatic: 'nearest',
  hideLockedGrips: true,
});
```

| Member | What it does |
| --- | --- |
| `getMode()` | `edit` or `view` |
| `applyMode(mode)` | asks `canEdit` and `beforeModeChange`, resolves to whether the mode is now that one; an unknown mode is refused |
| `updatePermissions()` | asks the hooks again and leaves edit mode when `canEdit` no longer allows it |
| `setPanelLock(id, flags)` | changes `locked`, `static`, `draggable`, `resizable`; `war-panel-lock-change` has `id`, `locked`, `previous` and `next` |
| `addPanel(item)`, `removePanel(id)` | refused in view mode with `war-action-rejected` unless `{ force: true }`; `force` never passes over `canRemovePanel` |
| `isPending` | true while an answer is awaited; disable your edit switch then |
| `close()` | gives the element back as it was |

Events on the element: `war-mode-change` (`previousMode`, `mode`, `source`: `api`, `direct` or `permission`), `war-permission-denied` (`action`: `enterEdit`, `move`, `resize` or `lock`, and `id`), `war-edit-pending` (`pending`).

A hook allows only by returning true; one that throws denies. `canEdit` may return a promise; the panel hooks answer at once, because a pointer is waiting. With an asynchronous answer or a `beforeModeChange`, `setMode` returns false and the mode changes later. A later request replaces a waiting one.

A panel is moved or resized only when both its flags and the hook allow it, and the grip and handles show the same. The hooks are asked again each time the dashboard is drawn; call `updatePermissions()` after a role changes. `toggleLock`, `moveItem` and `resizeItem` refused by a hook return without a change.

`showLockButton` puts a lock button in the header of every panel the role may lock, in edit mode (`lockButtonLabel` names it). `lockLevel` says what that button and `toggleLock` flip: `locked` (default), `static`, `position` (`draggable`) or `size` (`resizable`). A lock change ends a running move or resize of that panel first; an unknown panel id changes nothing and warns in development.

`toolbar` takes an element of yours, rendered by you (a slot of your page works too): it is in the page only in edit mode. It gets `role="toolbar"` and `aria-label="Dashboard edit tools"` unless it has its own, and `close()` gives it back as it was. The arrow, Home and End keys move along its controls, following the reading direction; inside text fields and selects, and with Ctrl, Meta or Alt, those keys keep their normal use. When a focused control of the toolbar or a lock button goes away, focus moves to the first panel.

The element's own `removeItem` and `addItem` stay ungated, as before.

The panel hooks are asked on each draw, once per panel and action, with no cache to invalidate.

**Permissions here are not a security boundary.** They decide what the page offers. The server that stores a layout must check who sends it.

### Lock indicator

`lockIndicator` marks, in edit mode only, each panel that cannot move or resize. `style` is `badge` (default), `border` or `none`; `position` is one of the four corners (`bottom-start` by default); `render(panel, kinds)` returns your own mark, or null for none. The kinds are `static`, `locked`, `position` (not draggable) and `size` (not resizable), each with its own icon and words, so they are told apart without colour. The mark takes focus and shows its words in a tooltip. The panel makes room for the badge, so it covers no content. While `lockIndicator` is set, the built-in "Locked" text is not shown. `--war-dash-locked-border` colours the mark.

### Edit session

With `session`, entering edit mode notes the layout. `editing.isDirty` compares place, size and lock flags with it, and `war-dirty-change` `{ isDirty }` fires, and is read politely, when that changes. `el.commitEdit()` keeps the changes; `war-edit-commit` carries `changes`: `{ id, kind: 'added' | 'removed' | 'changed', previous, next }`. `el.revertEdit()` restores the layout, its flags and its added and removed panels. Leaving edit mode without either keeps the changes, or drops them with `autoCommit: false`. Losing the permission to edit cancels the session.

### Stored layouts

`editing.serialize({ includeMode })` gives `{ schemaVersion: 1, mode?, layout }`: the panels of the active breakpoint, with flags that say the default left out. `editing.restore(text or data)` reads it back and returns `{ ok }` or `{ ok: false, error }`; a bad document changes nothing and also fires `war-layout-error`. A bare list of panels is read as version 0. A newer version is refused. Fields it does not know are kept. Static panels that overlap are accepted: one is moved, with a development warning. A restore drops the positions stored for other breakpoints.

### Announcements

With `announcer`, a mode change is read with the panel and lock counts, and a refused action interrupts. `messages` replaces `editOn`, `editOff`, `lock`, `unlock`, `denied` and `deniedPanel`, with `{count}`, `{locked}` and `{title}`. It also replaces the texts of the element: `dirty`, `clean`, `grab`, `move`, `resize`, `drop`, `cancel`, `rejected` and `blocked` (a locked panel), with `{title}`, `{x}`, `{y}`, `{w}` and `{h}`. `editing.announce(message, { assertive })` says your own. `enabled: false`, or `announce = false` on the element, silences them. Polite messages of one dashboard replace each other when they come within 150 ms; the live region is the one of the page.

### Content in edit mode

Panel content is never removed by a mode change: what is typed and its focus stay. Read the mode with `editing.getMode()` or `war-mode-change`. Content inside a panel reads it with `handleDashboardMode(node, onChange)`: `{ mode, close() }`, `view` outside a dashboard. `renderEditContent(panel)`, or `renderEditContent` on a panel, adds settings inside that panel, made once on entering edit mode and removed in view mode.

### Grid overlay

`editOverlay` draws behind the panels the cells they snap to: `style` `lines` (default), `dots` or `cells`, always or with `showDuringDragOnly`. It is `aria-hidden`, takes no pointer events, is never in view mode or in a stacked dashboard, and does not fade with reduced motion. `--war-dash-overlay-color` sets its ink.

## Keyboard rules

Opt-in; nothing changes until they are created, and `close()` takes them off.

```ts
import { createDashboardKeyboard } from '@warlockcode/warui/components/dashboard-layout/dashboard-keyboard';

const keys = createDashboardKeyboard(el, { toggleButton, focusOnRemove: 'next' });
```

The bindings are in `DASHBOARD_DEFAULT_SHORTCUTS`; change them with `setShortcuts()`. Templates for the announcements go in `messages` and `rtlMessages`, keyed `dashKb*`.

### Pointer and keyboard parity

| Action | Pointer | Keyboard |
| --- | --- | --- |
| focus a panel | click | Tab, then arrows, Home, End |
| switch edit mode | the toggle button | Control+Alt+E |
| move a panel | drag the header or grip | Enter, arrows, Enter; menu: Move to position |
| resize a panel | drag a resize handle | Shift+arrows; menu: Resize |
| cancel a move | Escape while dragging | Escape |
| use panel content | click it | Enter or F2, then Escape |
| maximize and restore | the panel action, the restore button | Control+Shift+M, Escape |
| open panel settings | the panel action | Shift+F10, Settings |
| remove a panel | menu: Remove | Delete; menu: Remove |
| open the panel menu | openMenu from a panel action | Shift+F10 or ContextMenu |
