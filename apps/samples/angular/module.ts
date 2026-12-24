import { Component, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { WarButton } from '@warlockcode/warui-angular';

@Component({
  selector: 'warui-module',
  standalone: false,
  template: `
    <form (submit)="add($event)">
      <war-button-angular type="submit">Add</war-button-angular>
    </form>
    <output aria-label="Count">{{ count }}</output>
  `,
})
export class ModuleSample {
  // A plain field: without zone.js the template listener refreshes the view.
  protected count = 0;

  protected add(event: Event): void {
    event.preventDefault();
    this.count += 1;
  }
}

@NgModule({
  declarations: [ModuleSample],
  imports: [BrowserModule, WarButton],
  bootstrap: [ModuleSample],
})
export class SampleModule {}
