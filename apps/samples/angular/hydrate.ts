import { Component, signal } from '@angular/core';
import { WarButton } from '@warlockcode/warui-angular';

@Component({
  selector: 'warui-hydrate',
  imports: [WarButton],
  template: `
    <form (submit)="add($event)">
      <war-button-angular type="submit">Add</war-button-angular>
    </form>
    <output aria-label="Count">{{ count() }}</output>
  `,
})
export class HydrateSample {
  protected readonly count = signal(0);

  protected add(event: Event): void {
    event.preventDefault();
    this.count.update((count) => count + 1);
  }
}
