# Date picker accessibility: support matrix and conformance statement

This page covers `war-date-time-picker` with `mode="date"`: the single date picker, its
range selection, its popup, inline and full-screen forms.

| Product                       | `@warlockcode/warui` 2.1.0                                                                                                            |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Statement date                | 28 December 2026                                                                                                                      |
| Standard                      | WCAG 2.2, levels A and AA                                                                                                             |
| Method                        | Unit tests, browser tests in Chromium, Firefox and WebKit, axe-core on the inline, range, month, year, error and popup configurations |
| Screen reader and device runs | **Not run by hand**                                                                                                                   |

Nothing on this page is a claim that a person has checked the picker with a screen reader.
The expected output below is what the markup asks a screen reader to say; what each one
really says can differ and has not been observed.

## Screen reader support matrix

Every expected result applies to these pairs: NVDA with Chrome, Firefox and Edge; JAWS with
Chrome, Firefox and Edge; VoiceOver with Safari on macOS; VoiceOver on iOS; TalkBack with
Chrome.

| Feature                                    | Expected                                                                                                           | Observed       | Tester         | Date           | Version |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ | -------------- | -------------- | -------------- | ------- |
| F01 Field name and description             | The label (or `aria-label`, or "Date"), then the hint, the format and the app's description; "required" when it is | not tested yet | not tested yet | not tested yet | 2.1.0   |
| F02 Calendar button                        | A button with the action and the chosen date, collapsed or expanded, opens a dialog                                | not tested yet | not tested yet | not tested yet | 2.1.0   |
| F03 Dialog                                 | A dialog named by the label and the month; with `modalPopup` the page behind cannot be reached                     | not tested yet | not tested yet | not tested yet | 2.1.0   |
| F04 Grid                                   | A grid; the weekday's full name as the column header; "Week n" as the row header                                   | not tested yet | not tested yet | not tested yet | 2.1.0   |
| F05 Day names                              | The full date in the word order of the locale, not a bare number                                                   | not tested yet | not tested yet | not tested yet | 2.1.0   |
| F06 Grid keys                              | Arrows, Home, End, Page Up and Page Down read the new day                                                          | not tested yet | not tested yet | not tested yet | 2.1.0   |
| F07 Selected and today                     | "selected" on the chosen day, "current date" on today                                                              | not tested yet | not tested yet | not tested yet | 2.1.0   |
| F08 Disabled days                          | "unavailable" or "dimmed", and the reason when the day can be focused                                              | not tested yet | not tested yet | not tested yet | 2.1.0   |
| F09 Initial focus                          | The dialog, then the selected day, else today, else the first day that can be picked                               | not tested yet | not tested yet | not tested yet | 2.1.0   |
| F10 Focus trap                             | Tab stays in the dialog                                                                                            | not tested yet | not tested yet | not tested yet | 2.1.0   |
| F11 Close                                  | Escape or a pick returns to the button, or to what `restoreFocus` names                                            | not tested yet | not tested yet | not tested yet | 2.1.0   |
| F12 Month changes                          | The new month and year, once                                                                                       | not tested yet | not tested yet | not tested yet | 2.1.0   |
| F13 Errors                                 | The error when it appears; "invalid" on the field                                                                  | not tested yet | not tested yet | not tested yet | 2.1.0   |
| F14 Ranges                                 | "range start", "range end", "in range"; the possible end and its length; the confirmed range                       | not tested yet | not tested yet | not tested yet | 2.1.0   |
| F15 Focus indicator                        | Visual only                                                                                                        | not tested yet | not tested yet | not tested yet | 2.1.0   |
| F16 Non-colour cues                        | Visual only                                                                                                        | not tested yet | not tested yet | not tested yet | 2.1.0   |
| F17 Forced colors                          | Visual only                                                                                                        | not tested yet | not tested yet | not tested yet | 2.1.0   |
| F18 Reduced motion                         | Announcements and focus do not wait for any animation                                                              | not tested yet | not tested yet | not tested yet | 2.1.0   |
| F19 Header buttons                         | "Previous month" or "Next month", with the month when `navTargetLabels` is on; the limit when at it                | not tested yet | not tested yet | not tested yet | 2.1.0   |
| F20 Month and year views                   | A grid of months or years with rows; the new view is announced                                                     | not tested yet | not tested yet | not tested yet | 2.1.0   |
| F21 Targets and dragging                   | Two activations pick a range                                                                                       | not tested yet | not tested yet | not tested yet | 2.1.0   |
| F22 Inline calendar (postponed, P2)        | A named group with a grid, no dialog                                                                               | not tested yet | not tested yet | not tested yet | 2.1.0   |
| F23 Typed input (postponed, P2)            | The read date, a warning when day and month could be swapped; spin buttons for segments                            | not tested yet | not tested yet | not tested yet | 2.1.0   |
| F24 Language and direction (postponed, P2) | Names and messages in the chosen language; arrows follow the visual direction                                      | not tested yet | not tested yet | not tested yet | 2.1.0   |
| F25 Announcer (postponed, P2)              | What `onAnnounce` returns, or nothing                                                                              | not tested yet | not tested yet | not tested yet | 2.1.0   |
| F26 Zoom and small screens                 | A full-screen dialog                                                                                               | not tested yet | not tested yet | not tested yet | 2.1.0   |
| F27 Touch screen readers (postponed, P2)   | Swipe order: header, weekdays, days by row, footer; the escape or back gesture closes                              | not tested yet | not tested yet | not tested yet | 2.1.0   |

## State legend

Each state has a cue that does not depend on colour.

| State               | Cue                                    | For assistive technology                            |
| ------------------- | -------------------------------------- | --------------------------------------------------- |
| Selected            | Bold number on a filled day            | `aria-selected="true"`                              |
| Today               | Ring around the day                    | `aria-current="date"`                               |
| Disabled            | Line through the number                | `aria-disabled="true"`                              |
| Range start and end | As selected, with a shape of their own | "range start", "range end" in the name              |
| Middle of a range   | Dotted underline                       | "in range" in the name                              |
| Focus               | 2px outline, apart from the day        | Real focus                                          |
| Error               | Message text under the field           | `aria-invalid`, `aria-errormessage`, `role="alert"` |

`rangePatterns` and `highContrast` add more cues.

## WCAG 2.2 conformance statement

"Supports" means the component meets the criterion in its default setup as far as the
automated checks and code review show. "Partial" has a note. "Not applicable" means the
component has no such content. Criteria that depend on the page (its title, its language,
its navigation) are the app's.

| Criterion                              | Level | Result         | Notes                                                                 |
| -------------------------------------- | ----- | -------------- | --------------------------------------------------------------------- |
| 1.1.1 Non-text content                 | A     | Supports       | Header arrows and icons have text names                               |
| 1.2.1 Audio-only and video-only        | A     | Not applicable | No media                                                              |
| 1.2.2 Captions (prerecorded)           | A     | Not applicable | No media                                                              |
| 1.2.3 Audio description or alternative | A     | Not applicable | No media                                                              |
| 1.2.4 Captions (live)                  | AA    | Not applicable | No media                                                              |
| 1.2.5 Audio description                | AA    | Not applicable | No media                                                              |
| 1.3.1 Info and relationships           | A     | Supports       | Grid, headers, group and dialog roles                                 |
| 1.3.2 Meaningful sequence              | A     | Supports       | DOM order is the reading order                                        |
| 1.3.3 Sensory characteristics          | A     | Supports       | No instruction relies on shape or position                            |
| 1.3.4 Orientation                      | AA    | Supports       | No orientation is locked                                              |
| 1.3.5 Identify input purpose           | AA    | Partial        | `autocomplete` has to be set by the app                               |
| 1.4.1 Use of colour                    | A     | Supports       | See the state legend                                                  |
| 1.4.2 Audio control                    | A     | Not applicable | No sound                                                              |
| 1.4.3 Contrast (minimum)               | AA    | Supports       | Built-in themes, tested per state; app themes are the app's           |
| 1.4.4 Resize text                      | AA    | Partial        | Not measured at 200% text size                                        |
| 1.4.5 Images of text                   | AA    | Supports       | No images of text                                                     |
| 1.4.10 Reflow                          | AA    | Supports       | Tested at 320px                                                       |
| 1.4.11 Non-text contrast               | AA    | Partial        | The focus ring is measured; other boundaries are not                  |
| 1.4.12 Text spacing                    | AA    | Supports       | Tested: no day is cut                                                 |
| 1.4.13 Content on hover or focus       | AA    | Partial        | Day tips have not been checked against this criterion                 |
| 2.1.1 Keyboard                         | A     | Supports       | Every action has a key                                                |
| 2.1.2 No keyboard trap                 | A     | Supports       | Escape always leaves                                                  |
| 2.1.4 Character key shortcuts          | A     | Supports       | They act only while the picker has the focus                          |
| 2.2.1 Timing adjustable                | A     | Not applicable | No time limit                                                         |
| 2.2.2 Pause, stop, hide                | A     | Supports       | No motion lasts 5 seconds                                             |
| 2.3.1 Three flashes                    | A     | Supports       | Nothing flashes                                                       |
| 2.4.1 Bypass blocks                    | A     | Not applicable | Page level                                                            |
| 2.4.2 Page titled                      | A     | Not applicable | Page level                                                            |
| 2.4.3 Focus order                      | A     | Supports       |                                                                       |
| 2.4.4 Link purpose                     | A     | Not applicable | No links                                                              |
| 2.4.5 Multiple ways                    | AA    | Not applicable | Page level                                                            |
| 2.4.6 Headings and labels              | AA    | Supports       | The app gives a meaningful `label`                                    |
| 2.4.7 Focus visible                    | AA    | Supports       |                                                                       |
| 2.4.11 Focus not obscured (minimum)    | AA    | Supports       | Sticky content of the app is the app's                                |
| 2.5.1 Pointer gestures                 | A     | Supports       | No path or multi-point gesture is needed                              |
| 2.5.2 Pointer cancellation             | A     | Supports       | Actions happen on release; a drag can be cancelled                    |
| 2.5.3 Label in name                    | A     | Supports       |                                                                       |
| 2.5.4 Motion actuation                 | A     | Not applicable | No device motion                                                      |
| 2.5.7 Dragging movements               | AA    | Supports       | Two clicks pick a range                                               |
| 2.5.8 Target size (minimum)            | AA    | Supports       | Tested at both densities                                              |
| 3.1.1 Language of page                 | A     | Not applicable | Page level                                                            |
| 3.1.2 Language of parts                | AA    | Supports       | The popup carries `lang` when it differs from the page                |
| 3.2.1 On focus                         | A     | Supports       | Focus alone changes nothing that was not asked for                    |
| 3.2.2 On input                         | A     | Supports       |                                                                       |
| 3.2.3 Consistent navigation            | AA    | Not applicable | Page level                                                            |
| 3.2.4 Consistent identification        | AA    | Supports       | The same controls keep the same names                                 |
| 3.2.6 Consistent help                  | A     | Not applicable | Page level                                                            |
| 3.3.1 Error identification             | A     | Supports       | Suppressing error announcements with the announcer breaks this        |
| 3.3.2 Labels or instructions           | A     | Supports       | Use `showFormatHint` for typed input                                  |
| 3.3.3 Error suggestion                 | AA    | Partial        | Limits say what is allowed; a badly typed date gets a general message |
| 3.3.4 Error prevention                 | AA    | Not applicable | The picker submits nothing by itself                                  |
| 3.3.7 Redundant entry                  | A     | Not applicable | Page level                                                            |
| 3.3.8 Accessible authentication        | AA    | Not applicable | No authentication                                                     |
| 4.1.2 Name, role, value                | A     | Supports       |                                                                       |
| 4.1.3 Status messages                  | AA    | Supports       | Live region or the app's announcer                                    |

## Known issues

- axe-core crashes the Firefox page on the modal dialog
  ([#1829](https://github.com/jmmana/WarUI/issues/1829)); Chromium and WebKit audit that
  state.
- A day outside `min` or `max` can only be focused with `disabledFocusPolicy="focusable"`,
  except when it is the grid's only tab stop.
- There is no message for a month in which every day is disabled.

## Workarounds

- To reach days outside `min` or `max`, and to keep a header button at its limit in the tab
  order, set `disabledFocusPolicy="focusable"`.
- To make the page behind a popup unreachable, set `modalPopup`; the dialog then has the month
  as a heading in its name.

## Keeping it current

Review this page for every minor release: run the browser tests, update the version and date,
and record any screen reader run in the matrix with the tester's initials.
