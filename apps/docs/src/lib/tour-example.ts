import type { WarTour, WarTourStep } from '@warlockcode/warui';
import { defineKitExample } from './kit-example.js';

/** The sample screen the tour walks through, built inside the stage. */
export function tourSteps(app: ParentNode): WarTourStep[] {
  const part = (name: string) => () =>
    app.querySelector(`[data-part="${name}"]`);
  return [
    {
      id: 'search',
      title: 'Search',
      text: 'Find any record from here.',
      target: part('search'),
    },
    {
      id: 'save',
      title: 'Save your work',
      text: 'Changes are kept when you save.',
      target: part('save'),
    },
    {
      id: 'profile',
      title: 'Your profile',
      text: 'Account settings live here.',
      target: part('profile'),
    },
  ];
}

export const warTourExample = defineKitExample<WarTour>({
  tag: 'war-tour',
  react: 'WarTour',
  events: [
    'war-tour-start',
    'war-step-change',
    'war-tour-end',
    'war-action',
    'war-navigate',
    'war-missing-target',
    'war-answer',
    'war-feedback',
    'war-checklist-change',
    'war-sandbox',
    'war-error',
  ],
  prepare(tour, { stage, el }) {
    let app = stage.querySelector<HTMLElement>('[data-app]');
    if (!app) {
      app = el('div', '', { 'data-app': '' });
      app.style.cssText =
        'display:flex;flex-wrap:wrap;gap:3rem;justify-content:space-between;padding:1rem;min-block-size:14rem;align-content:start;border:1px solid';
      const search = el('input', '', {
        'data-part': 'search',
        'aria-label': 'Search',
        placeholder: 'Search',
        name: 'search',
      });
      const save = el('span', 'Save', { 'data-part': 'save', tabindex: '0' });
      const profile = el('span', 'Profile', {
        'data-part': 'profile',
        tabindex: '0',
      });
      for (const node of [save, profile])
        node.style.cssText = 'border:1px solid;padding:.5rem 1rem';
      app.append(search, save, profile);
      stage.append(app);
    }
    tour.steps = tourSteps(app);
    // Keeps the overlay inside the stage, so the page stays usable.
    tour.container = `.${stage.className}`;
    tour.scrollIntoViewOnStep = false;
  },
  show: (tour) => void tour.start(),
  showLabel: 'Start tour',
});
