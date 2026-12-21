import { mulberry32 as mulberry } from '../../base/reliability-kit.js';
import { css } from 'lit';

export interface WarTooltipReferenceState {
  id: string;
  label: string;
  props: Record<string, unknown>;
}


/** States a screenshot or accessibility suite should cover. */
export const tooltipReferenceStates: readonly WarTooltipReferenceState[] = [
  {
    id: 'default',
    label: 'Default',
    props: { content: 'Saves a copy you can restore later.' },
  },
  {
    id: 'titled',
    label: 'Title and shortcut',
    props: { content: 'Saves a copy.', title: 'Save', shortcut: 'Ctrl+S' },
  },
  {
    id: 'info',
    label: 'Information',
    props: { content: 'Autosave is on.', type: 'info' },
  },
  {
    id: 'error',
    label: 'Error type',
    props: { content: 'Saving failed.', type: 'error' },
  },
  { id: 'loading', label: 'Loading', props: { loading: true, skeleton: true } },
  {
    id: 'empty',
    label: 'Empty',
    props: { emptyMessage: 'No details yet. Choose another item.' },
  },
  {
    id: 'invalid',
    label: 'Invalid value',
    props: { value: Number.POSITIVE_INFINITY },
  },
  {
    id: 'dark',
    label: 'Dark',
    props: { content: 'Dark scheme.', theme: 'dark' },
  },
  {
    id: 'high-contrast',
    label: 'High contrast',
    props: { content: 'High contrast.', theme: 'high-contrast' },
  },
  {
    id: 'compact',
    label: 'Compact density',
    props: { content: 'Compact.', density: 'compact', size: 'small' },
  },
  {
    id: 'clamped',
    label: 'Clamped text',
    props: {
      content: 'A long explanation that needs more than one line to read.',
      maxLines: 1,
      showMore: true,
    },
  },
  {
    id: 'unstyled',
    label: 'Unstyled',
    props: { content: 'Behaviour only.', unstyled: true },
  },
];


/** The reference states in a repeatable order for a seed. Equal seeds give equal orders. */
export function getTooltipReplay(seed: number): WarTooltipReferenceState[] {
  const random = mulberry(seed);
  const order = [...tooltipReferenceStates];
  for (let index = order.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [order[index], order[other]] = [order[other]!, order[index]!];
  }
  return order;
}


export const tooltipReliabilityStyles = css`
  [part~='tooltip'][data-compact] [part='image'],
  [part~='tooltip'][data-compact] [data-shortcut],
  [part~='tooltip'][data-compact] [part='icon'] {
    display: none;
  }
  [data-content][data-updated] {
    animation: war-tooltip-update var(--war-tooltip-update-duration, 160ms)
      ease-out;
  }
  @keyframes war-tooltip-update {
    from {
      opacity: 0.4;
    }
    to {
      opacity: 1;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    [data-content][data-updated] {
      animation: none;
    }
  }
  [part='diagnostics'] {
    font: 0.75rem/1.4 monospace;
    padding: 0.5rem;
    border: 1px dashed currentcolor;
  }
`;
