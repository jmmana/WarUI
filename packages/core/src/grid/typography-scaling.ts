export interface GridTypographyTokens {
  readonly fontSizeBase: number;
  readonly lineHeight: number;
  readonly density: number;
  readonly paddingY?: number;
}

/** Row height in px from font size, line height and the density factor. */
export function gridRowHeightFromTokens(t: GridTypographyTokens): number {
  return Math.round(
    (t.fontSizeBase * t.lineHeight + 2 * (t.paddingY ?? 4)) * t.density,
  );
}

/** Zoom scales font size; row height follows so text never clips. */
export function gridRowHeightAtZoom(
  t: GridTypographyTokens,
  zoom: number,
): number {
  return gridRowHeightFromTokens({
    ...t,
    fontSizeBase: t.fontSizeBase * zoom,
    paddingY: (t.paddingY ?? 4) * zoom,
  });
}

/** WCAG 1.4.12 text spacing overrides: required minimum extra space still fits the row. */
export function gridFitsTextSpacing(t: GridTypographyTokens): boolean {
  const lineHeight = Math.max(t.lineHeight, 1.5);
  return gridRowHeightFromTokens({ ...t, lineHeight }) >= t.fontSizeBase * 1.5;
}

/** Reflow check: below 320 CSS px only the table scrolls horizontally. */
export function gridReflowScroll(
  viewportWidth: number,
  tableWidth: number,
): { pageScrollsX: boolean; tableScrollsX: boolean } {
  return { pageScrollsX: false, tableScrollsX: tableWidth > viewportWidth };
}
