import { Component } from '@angular/core';
import { WarButton } from '@warlockcode/warui-angular';

@Component({
  selector: 'warui-sample',
  imports: [WarButton],
  template: `
    <form (submit)="submit($event)">
      <war-button-angular type="submit" name="action" value="save"
        >Save</war-button-angular
      >
      <war-button-angular [loading]="true">Saving</war-button-angular>
      <war-button-angular [iconOnly]="true" label="More options"
        ><span aria-hidden="true">⋯</span></war-button-angular
      >
      <output aria-label="Submitted value"></output>
    </form>
  `,
})
export class Sample {
  protected submit(event: SubmitEvent): void {
    event.preventDefault();
    if (!(event.currentTarget instanceof HTMLFormElement)) return;
    const form = event.currentTarget;
    const output = form.querySelector('output');
    if (output)
      output.value = String(
        new FormData(form, event.submitter).get('action') ?? '',
      );
  }
}
