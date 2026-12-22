import type {
  WarScheduler,
  WarSchedulerEvent,
  WarSchedulerResource,
} from '@warlockcode/warui';
import type { Example } from './examples.js';

export const SCHEDULER_DATE = '2026-03-03';

export const SCHEDULER_RESOURCES: WarSchedulerResource[] = [
  { id: 'room-1', title: 'Room 1', color: '#0f766e' },
  { id: 'room-2', title: 'Room 2', color: '#7c3aed' },
];

/** A week of appointments stored in UTC. */
export const SCHEDULER_EVENTS: WarSchedulerEvent[] = [
  {
    id: 'check-up',
    title: 'Check-up',
    start: '2026-03-03T09:00:00Z',
    end: '2026-03-03T10:30:00Z',
    resourceId: 'room-1',
  },
  {
    id: 'follow-up',
    title: 'Follow-up',
    start: '2026-03-03T09:30:00Z',
    end: '2026-03-03T11:00:00Z',
    resourceId: 'room-2',
    color: '#c2410c',
  },
  {
    id: 'course',
    title: 'Course',
    start: '2026-03-04',
    end: '2026-03-05',
    allDay: true,
  },
  {
    id: 'review',
    title: 'Weekly review',
    start: '2026-03-05T14:00:00Z',
    end: '2026-03-05T15:00:00Z',
    recurrence: { frequency: 'weekly' },
  },
];

/** The same markup for every framework, with its own tag and event binding. */
export function schedulerSources(
  attributes = '',
  script = 'scheduler.events = events;',
): Example['sources'] {
  const all = ` date="${SCHEDULER_DATE}"${attributes}`;
  return {
    html: `<war-scheduler${all}></war-scheduler>\n<script type="module">\n  const scheduler = document.querySelector('war-scheduler');\n  ${script}\n</script>`,
    react: `<WarScheduler events={events}${all} />`,
    angular: `<war-scheduler-angular [events]="events"${all}></war-scheduler-angular>`,
    vue: `<WarScheduler :events="events"${all} />`,
    blazor: `<WarScheduler Events="events"${all} />`,
  };
}

/** Puts a scheduler and a line for the last thing it reported in `target`. */
export async function renderScheduler(
  target: HTMLElement,
  properties: Partial<WarScheduler>,
): Promise<WarScheduler> {
  await import('@warlockcode/warui/components/scheduler/war-scheduler');
  const document = target.ownerDocument;
  const scheduler = document.createElement('war-scheduler');
  const output = document.createElement('p');
  output.setAttribute('aria-live', 'polite');
  Object.assign(scheduler, {
    date: SCHEDULER_DATE,
    timeZone: 'UTC',
    events: SCHEDULER_EVENTS,
    ...properties,
  });
  for (const name of ['war-slot-select', 'war-event-click', 'war-event-change'])
    scheduler.addEventListener(name, (event) => {
      const { start, end } = (
        event as CustomEvent<{ start: string; end: string }>
      ).detail;
      output.textContent = `${name}: ${start} to ${end}`;
    });
  target.replaceChildren(scheduler, output);
  await scheduler.updateComplete;
  return scheduler;
}
