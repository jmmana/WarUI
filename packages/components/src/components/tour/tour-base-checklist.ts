import type { WarTourTask } from './tour-types.js';
import { getTourHost } from './tour-host.js';
import { WarTourBaseNavigation } from './tour-base-navigation.js';

/** Checklist tasks, paths, discovery prompts and reminders of the tour. */
export abstract class WarTourBaseChecklist extends WarTourBaseNavigation {
  // ---- onboarding ----------------------------------------------------------

  /**
   * Checklist tasks with their completion state.
   */
  get tasks(): WarTourTask[] {
    const host = getTourHost(this);
    return (this.checklist ?? []).map((task) => ({
      ...task,
      done: task.done || host.saved.tasks.includes(task.id),
    }));
  }
  /**
   * Marks a checklist task done.
   */
  complete(id: string): boolean {
    const host = getTourHost(this);
    const task = this.tasks.find((entry) => entry.id === id);
    if (!task || task.done) return false;
    host.saved.tasks.push(id);
    host.save();
    const tasks = this.tasks;
    const done = tasks.filter((entry) => entry.done).length;
    if (this.celebrate) host.celebration = this.text('tourWellDone');
    this.send('checklist-change', { id, done, count: tasks.length });
    this.speak(this.text('tourTasks', { done, count: tasks.length }));
    this.requestUpdate();
    return true;
  }
  /**
   * Chooses a role path, which sets the checklist and starts its tour.
   */
  choosePath(id: string): boolean {
    const path = this.paths?.find((entry) => entry.id === id);
    if (!path) return false;
    if (path.checklist) this.checklist = path.checklist;
    this.send('interaction', { action: 'path', id });
    return this.start(path.tour, 'button');
  }
  /**
   * Tells the discovery prompt that a feature was used.
   */
  markUsed(feature: string): void {
    const host = getTourHost(this);
    host.used.add(feature);
    if (this.discovery?.feature === feature && host.prompt === 'discovery') {
      host.prompt = null;
      this.requestUpdate();
    }
  }
  /**
   * Unread product announcements.
   */
  get unread(): number {
    const host = getTourHost(this);
    return (this.announcements ?? []).filter(
      (entry) => !host.saved.read.includes(entry.id),
    ).length;
  }
  private dismissPrompt(forever: boolean): void {
    const host = getTourHost(this);
    const key =
      host.prompt === 'discovery' ? this.discovery!.feature : 'remind';
    if (forever) {
      host.saved.dismissed.push(key);
      host.save();
    } else if (host.prompt === 'discovery') this.armDiscovery();
    host.prompt = null;
    this.requestUpdate();
  }
  /** Schedules the discovery hint until the feature has been used or dismissed. */
  private armDiscovery(): void {
    const host = getTourHost(this);
    const rule = this.discovery;
    if (!rule) return;
    this.later(
      'discovery',
      () => {
        if (
          host.used.has(rule.feature) ||
          host.saved.dismissed.includes(rule.feature)
        )
          return;
        host.prompt = 'discovery';
        this.requestUpdate();
      },
      rule.after,
    );
  }
  /**
   * Shows the reminder when there is unfinished progress.
   */
  checkReminder(): boolean {
    const host = getTourHost(this);
    if (
      !host.saved.resume ||
      this.opened ||
      host.saved.dismissed.includes('remind')
    )
      return false;
    host.prompt = 'remind';
    this.requestUpdate();
    return true;
  }
}
