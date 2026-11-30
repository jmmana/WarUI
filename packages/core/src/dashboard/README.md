# WarGrid dashboard layout model

`createDashboardLayout(options)` creates a framework-free dashboard layout
model. It has no DOM access. The caller supplies a container width and renders
the resolved rectangles. Implements DASH-A01-F01 to F03 of issue #263.
Collision handling, compaction, constraints, padding and aspect ratios are not
part of this slice. Items may overlap.

## Coordinate system

Each item has integer `x`, `y`, `w` and `h` in grid units. The origin is the
top-left cell. Normalization floors values, clamps `w` to `1..columns`, `x` to
`0..columns - w`, `y` to `>= 0` and `h` to `>= 1`.

## Options

| Option      | Default | Rules                                                      |
| ----------- | ------- | ---------------------------------------------------------- |
| `columns`   | `12`    | Floored. Below 1 is clamped to 1 with a warning.           |
| `rowHeight` | `100`   | Positive pixels. Invalid values warn and use the default.  |
| `gap`       | `0`     | Applies to both axes. Negative is 0. Rounded to an integer. |
| `gapX`      | `gap`   | Column gutter. Takes precedence over `gap` for width.      |
| `gapY`      | `gap`   | Row gutter. Takes precedence over `gap` for height.        |
| `items`     | `[]`    | Duplicate ids warn in development builds.                  |

## Formulas

- Column width = (containerWidth - gapX x (columns - 1)) / columns, with a
  minimum of 1px and a warning. A hidden container (width 0) yields zero
  column width and zero item widths.
- Item width = w x columnWidth + (w - 1) x gapX.
- Item height = h x rowHeight + (h - 1) x gapY.
- Left = x x (columnWidth + gapX). Top = y x (rowHeight + gapY).
- Container height = rows x rowHeight + (rows - 1) x gapY, where
  rows = max(y + h), or 0 with no items.
- Pixel snapping rounds the left, right, top and bottom edges, so adjacent
  items share an edge and never show a seam.

## Events

`update(patch)` applies a patch and emits one `layoutChange` event when the
normalized result differs. A patch that changes nothing emits nothing.

## Accessibility mapping

Render the container with `role="region"` and an `aria-label`, and items as
`role="list"` / `role="listitem"`. `resolve().items` is already in reading
order (y, then x), so DOM order and focus order follow it. Gaps are visual only.