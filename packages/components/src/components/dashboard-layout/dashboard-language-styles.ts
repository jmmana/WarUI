/** Titles that end on their own side, tooltips, short headers and the size mark. */
export const STYLES = `
header { position: relative; min-inline-size: 0; }
header .title { min-inline-size: 2rem; text-align: match-parent; }
header .subtitle, header .lock, header .action {
  min-inline-size: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.title[data-overflow='wrap'] {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: var(--_lines, 2);
  white-space: normal;
  overflow-wrap: anywhere;
}
.title[data-overflow='fade'] {
  text-overflow: clip;
  mask-image: linear-gradient(var(--_fade-to, to right), var(--_text) 80%, transparent);
}
.title[data-resolved-dir='rtl'] { --_fade-to: to left; }
.action[data-compact] { font-size: 0; }
.action[data-compact]::before { content: attr(data-icon); font-size: 0.875rem; }
header [data-collapsed] { display: none; }
.war-more { flex: none; cursor: pointer; }
.war-more-menu {
  position: absolute;
  inset-block-start: 100%;
  inset-inline-end: 0;
  z-index: 2;
  display: flex;
  flex-direction: column;
  max-inline-size: 100%;
  max-block-size: 8rem;
  overflow: auto;
  background: var(--war-dash-tile-bg);
  border: 1px solid var(--war-dash-tile-border);
}
.war-tooltip {
  position: absolute;
  z-index: 5;
  max-inline-size: 16rem;
  padding: 0.25rem 0.5rem;
  white-space: normal;
  overflow-wrap: anywhere;
  font-size: 0.875rem;
  color: var(--_text);
  background: var(--_surface);
  border: 1px solid var(--_border);
  border-radius: var(--_radius);
}
.war-size {
  position: absolute;
  inset-block-end: 0.25rem;
  inset-inline-start: 0.25rem;
  padding-inline: 0.25rem;
  pointer-events: none;
  color: var(--_text);
  background: var(--_surface);
  border: 1px solid var(--_border);
}
.war-hidden-count { margin: 0; flex-basis: 100%; }
`;
