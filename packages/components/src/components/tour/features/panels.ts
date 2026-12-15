/**
 * Panels: the checklist, path chooser, help launcher, announcements,
 * discovery and reminder banners, celebration and feedback prompt. Loaded when
 * `checklist`, `paths`, `launcher`, `announcements`, `discovery`, `remind`,
 * `celebrate` or `feedback` is set.
 */
import { html, nothing } from 'lit';
import { safeHref, type WarTourDefinition } from '../tour-model.js';
import type { WarTourTask } from '../war-tour.js';

/** The members of WarTour the panels read and write. */
interface PanelsHost {
  readonly tasks: WarTourTask[];
  readonly unread: number;
  tours: Record<string, WarTourDefinition> | null;
  registry: Record<string, WarTourDefinition>;
  page: string;
  opened: boolean;
  tour: string;
  paths: { id: string; label: string }[] | null;
  launcher: boolean;
  announcements:
    | { id: string; title: string; text: string; date?: string; tour?: string }[]
    | null;
  discovery: { title: string; tour?: string } | null;
  feedback: string;
  panel: 'launcher' | 'news' | null;
  prompt: 'remind' | 'discovery' | null;
  celebration: string;
  asking: boolean;
  saved: { read: string[] };
  allowed(rule: unknown): string;
  isCompleted(name: string): boolean;
  start(name: string | undefined, source: string): unknown;
  resume(): void;
  choosePath(id: string): void;
  dismissPrompt(stop: boolean): void;
  save(): void;
  send(name: string, detail: unknown): void;
  text(key: string, values?: Record<string, unknown>): string;
  format(value: number | Date): string;
  requestUpdate(): void;
}

export function render(host: unknown): unknown {
  const h = host as PanelsHost;
  const tasks = h.tasks;
  const done = tasks.filter((task) => task.done).length;
  const tours = Object.entries({ ...h.tours, ...h.registry }).filter(
    ([, definition]) =>
      (!definition.page || definition.page === h.page) &&
      !h.allowed(definition.audience),
  );
  const click = (text: unknown, run: () => unknown) =>
    html`<button
      type="button"
      @click=${() => {
        run();
        h.requestUpdate();
      }}
    >
      ${text}
    </button>`;
  return html`${
    tasks.length
      ? html`<div class="panel" part="checklist">
          <progress max=${tasks.length} value=${done}></progress>
          <span
            >${h.text('tourTasks', { done, count: tasks.length })}</span
          >
          <ul>
            ${tasks.map(
              (task) =>
                html`<li>
                  <span aria-hidden="true">${task.done ? '✓' : '○'}</span>
                  ${
                    task.tour
                      ? click(task.label, () =>
                          h.start(task.tour, 'button'),
                        )
                      : task.href && safeHref(task.href)
                        ? html`<a href=${task.href}>${task.label}</a>`
                        : task.label
                  }
                  ${
                    task.done
                      ? html`<small>${h.text('tourDone')}</small>`
                      : nothing
                  }
                </li>`,
            )}
          </ul>
        </div>`
      : nothing
  }
  ${
    h.paths && !h.opened
      ? html`<div
          class="row"
          role="group"
          aria-label=${h.text('tourChoosePath')}
        >
          <span>${h.text('tourChoosePath')}</span>
          ${h.paths.map((path) =>
            click(path.label, () => h.choosePath(path.id)),
          )}
        </div>`
      : nothing
  }
  ${
    h.launcher || h.announcements
      ? html`<div class="row">
          ${
            h.launcher
              ? click(
                  h.text('tourHelp'),
                  () =>
                    (h.panel =
                      h.panel === 'launcher' ? null : 'launcher'),
                )
              : nothing
          }
          ${
            h.announcements
              ? click(
                  html`${h.text('tourNews')}
                  ${
                    h.unread
                      ? html`<span class="badge"
                          >${h.format(h.unread)}</span
                        >`
                      : nothing
                  }`,
                  () => {
                    h.panel = h.panel === 'news' ? null : 'news';
                    h.saved.read = h.announcements!.map(
                      (entry) => entry.id,
                    );
                    h.save();
                  },
                )
              : nothing
          }
        </div>`
      : nothing
  }
  ${
    h.panel === 'launcher'
      ? html`<ul class="panel">
          ${tours.map(
            ([name, definition]) =>
              html`<li>
                ${click(definition.title ?? name, () =>
                  h.start(name, 'button'),
                )}
                ${
                  h.isCompleted(name)
                    ? html`<small>✓ ${h.text('tourDone')}</small>`
                    : nothing
                }
              </li>`,
          )}
        </ul>`
      : nothing
  }
  ${
    h.panel === 'news'
      ? html`<ul class="panel">
          ${(h.announcements ?? []).map(
            (entry) =>
              html`<li>
                <strong>${entry.title}</strong>
                ${
                  entry.date
                    ? html`<small
                        >${h.format(new Date(entry.date))}</small
                      >`
                    : nothing
                }
                <p>${entry.text}</p>
                ${
                  entry.tour
                    ? click(h.text('tourTry'), () =>
                        h.start(entry.tour, 'button'),
                      )
                    : nothing
                }
              </li>`,
          )}
        </ul>`
      : nothing
  }
  ${
    h.prompt
      ? html`<div class="banner row" role="status">
          <span
            >${
              h.prompt === 'remind'
                ? h.text('tourRemind')
                : h.discovery!.title
            }</span
          >
          ${
            h.prompt === 'remind'
              ? click(h.text('tourResume'), () => h.resume())
              : h.discovery!.tour
                ? click(h.text('tourTry'), () =>
                    h.start(h.discovery!.tour, 'button'),
                  )
                : nothing
          }
          ${click(h.text('tourSnooze'), () => h.dismissPrompt(false))}
          ${click(h.text('tourStopReminding'), () =>
            h.dismissPrompt(true),
          )}
        </div>`
      : nothing
  }
  ${
    h.celebration
      ? html`<div class="celebrate" role="status">★ ${h.celebration}</div>`
      : nothing
  }
  ${
    h.asking
      ? html`<div class="row" role="group" aria-label=${h.feedback}>
          <span>${h.feedback}</span>
          ${['yes', 'no'].map((answer) =>
            click(h.text(answer === 'yes' ? 'tourYes' : 'tourNo'), () => {
              h.asking = false;
              h.send('feedback', { tour: h.tour, answer });
            }),
          )}
        </div>`
      : nothing
  }`;
}
