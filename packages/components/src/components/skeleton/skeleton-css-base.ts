import { css } from 'lit';

/** Host variables, density and theme rules of the skeleton. */
export const skeletonCssBase = css`
    :host {
      display: block;
      --_dlh: 0.875em;
      --_dgap: var(--war-space-sm, 0.5rem);
      --_color: var(
        --war-skel-bg,
        var(--war-skeleton-color, var(--war-color-border-subtle))
      );
      --_highlight: var(
        --war-skel-highlight,
        var(
          --war-skeleton-highlight,
          color-mix(in oklab, var(--war-color-surface) 55%, transparent)
        )
      );
      --_radius: var(
        --war-skel-radius,
        var(--war-skeleton-radius, var(--war-radius-sm, 0.25rem))
      );
      --_gap: var(--war-skeleton-gap, var(--_dgap));
      --_lh: var(
        --war-skel-line-height,
        var(--war-skeleton-line-height, var(--_dlh))
      );
      --_lg: var(
        --war-skel-line-gap,
        var(--war-skeleton-line-gap, var(--_gap))
      );
      --_border: var(
        --war-skel-border,
        var(
          --war-color-border,
          color-mix(in oklab, CanvasText 20%, transparent)
        )
      );
      min-inline-size: 0;
      box-sizing: border-box;
      --_pitch: var(--war-skeleton-line-pitch, 1.625em);
      font-family:
        var(--war-skel-font-family, var(--war-font-family, system-ui)),
        system-ui,
        -apple-system,
        'Segoe UI',
        Roboto,
        'Noto Sans',
        'Noto Sans Arabic',
        'Noto Sans Hebrew',
        'Noto Sans Devanagari',
        'Noto Sans Thai',
        'Hiragino Sans',
        'Yu Gothic',
        'Noto Sans CJK SC',
        'Microsoft YaHei',
        'Apple SD Gothic Neo',
        'Malgun Gothic',
        sans-serif;
      --_dur: max(
        0.4s,
        var(
          --war-skeleton-animation-duration,
          var(--war-skel-animation-duration, 1.6s)
        )
      );
    }
`;
