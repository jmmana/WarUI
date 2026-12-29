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

## Languages and direction

`createDashboardLanguage(el, options)` from `components/dashboard-layout/dashboard-language` adds catalogs and direction rules. Without it the dashboard behaves as before, and none of it is in the first load.

```ts
const language = createDashboardLanguage(el, {
  catalogs: { 'pt-BR': { dashLabel: 'Painel' } },
  fallbackLocales: ['es'],
  dir: 'auto',
});
language.setLocale('pt-BR');
```

- A key is looked up in: the `messages` property and option, the catalog of the locale, then of its language, the registered texts, `fallbackMessages`, `fallbackLocales`, English, and last the key itself, so a control always has a name. `mergeStrategy: 'replace'` leaves the registered texts out.
- A text is a string with `{name}` slots (`{{` and `}}` are braces), a plural object (`{ '=0', zero, one, two, few, many, other }`) or a function `(values, locale) => string`. Values are inserted as text.
- Inserted texts are wrapped in first-strong isolates (U+2068, U+2069), also in accessible names and in text copied from them; `bidiIsolateParams` turns it off for all or for some names. Catalogs are copied when set.
- `translate(key, params, defaultText, locale)` replaces the catalogs. `messages` are then ignored.
- A change of language or direction during a drag keeps the drag going; the next announcement uses the new language.
- Events: `war-messages-change`, `war-locale-change`, `war-dir-change`, `war-missing-message` and `war-announcement` (what is really said).
- Announcements: `onAnnounce` (return `false` or `''` to say nothing), `muteAnnouncements`, `announcementPoliteness`. The dashboard has no collapse; opening and closing a hidden panel are announced.
- Handle names are logical: `e` (`inline-end`) is the end of the line. `setResizeHandles` also takes `inline-*`, `block-*`, `start-*`, `end-*`, and maps physical names with a warning.
- Panel styles use logical properties. The smallest browsers are the ones WarUI supports, which have them; vertical writing is out of scope.
- `getLayoutDocument()` and `setLayoutDocument()` store logical columns, so a layout saved in one direction opens mirrored in the other. `parsePhysicalLayout(items, { dir, columns })` converts positions measured from the left.

### Message keys

| Key | What it is | Values |
| --- | --- | --- |
| `dashLabel` | Name of the dashboard region | - |
| `dashEmpty` | Shown with no panels | - |
| `dashCount` | Description of the dashboard: how many panels | count |
| `dashGrab` | A panel was picked up | title, x, y |
| `dashMoved` | A grabbed panel moved | title, x, y |
| `dashResized` | A panel was resized | h, title, w |
| `dashDropped` | A panel was dropped | title, x, y |
| `dashCancelled` | A move was cancelled | title, x, y |
| `dashRejected` | The place is taken | title |
| `dashLocked` | The panel is locked | title |
| `dashEditOn` | Edit mode went on | - |
| `dashEditOff` | Edit mode went off | - |
| `dashBreakpoint` | The layout changed with the width | columns, name |
| `dashGrip` | Name of the move button | title |
| `dashHandle` | Name of a resize handle | title |
| `dashHidden` | Name of the hidden panels menu | - |
| `dashRemoved` | A panel was removed | title |
| `dashAdded` | A panel was added | title |
| `dashKeyMove` | What Space does, and the hint of a panel | - |
| `dashKeyResize` | What Shift and the arrows do | - |
| `dashKeyFocus` | What the arrows do | - |
| `dashLockedBadge` | Lock mark of a panel | - |
| `dashUnlockedMsg` | The panel was unlocked | title |
| `dashPosition` | Position and size of a panel | h, w, x, y |
| `dashMovable` | Role description of a movable panel | - |
| `dashRole` | Role description of the dashboard | - |
| `dashClose` | Closes an opened hidden panel | - |
| `dashKeyArrows` | Name of the arrow keys | - |
| `dashKeySpace` | Name of the Space key | - |
| `dashKeyShiftArrow` | Name of Shift with an arrow | - |
| `dashEditOnCount` | Edit mode on, with counts | count, locked |
| `dashEditOffCount` | Edit mode off, with counts | count, locked |
| `dashDenied` | An action is not allowed | - |
| `dashDeniedPanel` | An action on a panel is not allowed | title |
| `dashDirty` | There are unsaved changes | - |
| `dashClean` | There are no unsaved changes | - |
| `dashLockStatic` | Mark of a static panel | - |
| `dashLockLocked` | Mark of a locked panel | - |
| `dashLockPosition` | Mark of a panel that cannot move | - |
| `dashLockSize` | Mark of a panel that cannot resize | - |
| `dashLockButton` | Name of the lock button | title |
| `dashToolbar` | Name of the edit toolbar | - |
| `dashKbGrab` | Keyboard rules: panel picked up | h, title, w, x, y |
| `dashKbGrabbedHint` | Keys while a panel is grabbed | cancel, drop |
| `dashKbStep` | Each keyboard step | cols, h, title, w, x, y |
| `dashKbStepTerse` | Each keyboard step, short | cols, x, y |
| `dashKbResize` | Each keyboard resize step | h, maxw, w |
| `dashKbDrop` | Keyboard drop | h, title, w, x, y |
| `dashKbCancel` | Keyboard cancel | title, x, y |
| `dashKbBlocked` | The panel cannot move further | - |
| `dashKbLimit` | A size limit was reached | h, w |
| `dashKbStatic` | A static panel cannot move | title |
| `dashKbLocked` | A locked panel cannot move | title |
| `dashKbNoDrag` | The panel cannot move | title |
| `dashKbNoResize` | The panel cannot resize | title |
| `dashKbRejected` | A keyboard action is not possible | - |
| `dashKbSingle` | Not available in one column | - |
| `dashKbPosition` | Place in the order of a stacked dashboard | count, pos |
| `dashKbAdded` | A panel was added | title, x, y |
| `dashKbRemoved` | A panel was removed | title |
| `dashKbMoved` | A panel was moved to a position | title, x, y |
| `dashKbEnterHint` | How to reach the content of a panel | - |
| `dashKbEditable` | Role description while editing | - |
| `dashKbRestore` | Restores a maximized panel | - |
| `dashKbSettings` | Title of the settings dialog | title |
| `dashKbMenuMove` | Panel menu: move | - |
| `dashKbMenuMoveTo` | Panel menu: move to a position | - |
| `dashKbMenuResize` | Panel menu: resize | - |
| `dashKbMenuMaximize` | Panel menu: maximize | - |
| `dashKbMenuContent` | Panel menu: use the content | - |
| `dashKbMenuSettings` | Panel menu: settings | - |
| `dashKbMenuRemove` | Panel menu: remove | - |
| `dashKbMenuEdit` | Panel menu: edit mode | - |
| `dashKbColumn` | Field of the column | - |
| `dashKbRow` | Field of the row | - |
| `dashKbWidth` | Field of the width | - |
| `dashKbHeight` | Field of the height | - |
| `dashKbApply` | Button of the dialog | - |
| `dashMore` | Name of the overflow button | - |
| `dashPanelOpened` | A hidden panel was opened | title |
| `dashPanelClosed` | A hidden panel was closed | title |
| `dashReset` | The layout was reset | - |
| `dashRestored` | A stored layout was restored | count |
| `dashHiddenCount` | How many panels are hidden | count |
| `dashArrowHelp` | Arrow keys, left to right | - |
| `dashArrowHelpRtl` | Arrow keys, right to left | - |
| `dashArrowHelpLogical` | Arrow keys with the logical mapping | - |
| `dashSizeCells` | Size mark in cells | h, w |
| `dashSizePx` | Size mark in pixels | h, w |
| `dashSizePercent` | Size mark in percent | h, w |
| `dashSizeSet` | Size announced after a resize | size, title |
| `dashTipShortcut` | Tooltip with its keys | keys, text |
| `dashKeyShift` | Name of the Shift key | - |
| `dashKeyCtrl` | Name of the Control key | - |
| `dashKeyEnter` | Name of the Enter key | - |
| `dashKeyEscape` | Name of the Escape key | - |
| `dashHandle_n` | Handle toward the top | title |
| `dashHandle_s` | Handle toward the bottom | title |
| `dashHandle_e` | Handle toward the end | title |
| `dashHandle_w` | Handle toward the start | title |
| `dashHandle_ne` | Handle toward the top end | title |
| `dashHandle_nw` | Handle toward the top start | title |
| `dashHandle_se` | Handle toward the bottom end | title |
| `dashHandle_sw` | Handle toward the bottom start | title |
| `kitLoading` | A part is loading | - |
| `kitFailed` | A part could not load | - |
| `kitRetry` | Retry button | - |
| `kitEmpty` | Empty text version | - |
| `kitAsText` | Name of the text version | - |
| `kitKeys` | Name of the key list | - |
| `kitChanged` | What changed | from, to |
| `kitUnchanged` | Nothing changed | - |
