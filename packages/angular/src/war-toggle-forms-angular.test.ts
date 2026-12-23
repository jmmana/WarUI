import '@angular/compiler';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import { afterEach, beforeAll, expect, test, vi } from 'vitest';
import '@warlockcode/warui/components/checkbox/war-checkbox';
import '@warlockcode/warui/components/switch/war-switch';
import '@warlockcode/warui/components/toggle-button/war-toggle-button';
import '@warlockcode/warui/components/tri-state-checkbox/war-tri-state-checkbox';
import { provideWarFormValidators } from '@warui/angular-test-entry';
import { WarCheckbox } from '@warui/angular-test-generated/WarCheckbox.js';
import { WarSwitch } from '@warui/angular-test-generated/WarSwitch.js';
import { WarToggleButton } from '@warui/angular-test-generated/WarToggleButton.js';
import { WarTriStateCheckbox } from '@warui/angular-test-generated/WarTriStateCheckbox.js';

type Toggle = HTMLElement & {
  checked: boolean;
  pressed: boolean;
  state: string;
  updateComplete: Promise<unknown>;
};

const CASES = [
  { tag: 'war-checkbox', wrapper: WarCheckbox, property: 'checked', on: true, off: false, clicked: true },
  { tag: 'war-switch', wrapper: WarSwitch, property: 'checked', on: true, off: false, clicked: true },
  { tag: 'war-toggle-button', wrapper: WarToggleButton, property: 'pressed', on: true, off: false, clicked: true },
  { tag: 'war-tri-state-checkbox', wrapper: WarTriStateCheckbox, property: 'state', on: 'checked', off: 'unchecked', clicked: 'indeterminate' },
] as const;

beforeAll(() => {
  TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
});
afterEach(() => TestBed.resetTestingModule());

/** Mounts one wrapper bound to a `FormControl`, with its form validators. */
async function setup({ tag, wrapper, off }: (typeof CASES)[number], required = false) {
  class Host {
    readonly control = new FormControl<unknown>(off);
  }
  Component({
    standalone: true,
    imports: [ReactiveFormsModule, wrapper],
    template: `<${tag}-angular ${required ? 'required' : ''} [formControl]="control"></${tag}-angular>`,
  })(Host);
  TestBed.configureTestingModule({ providers: [provideWarFormValidators()] });
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  await fixture.whenStable();
  const element = (fixture.nativeElement as HTMLElement).querySelector(tag) as Toggle;
  await element.updateComplete;
  return { control: fixture.componentInstance.control, element };
}

/** Clicks the element the way a user does and waits for it to render. */
async function click(element: Toggle) {
  const find = (selector: string) => element.shadowRoot!.querySelector<HTMLElement>(selector);
  const target = find('[part~="control"]') ?? find('[part~="base"]') ?? find('button');
  (target ?? element).dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, detail: 1 }));
  await element.updateComplete;
}

test.each(CASES)('$tag: the FormControl holds the state, both ways, and reset() clears it', async (entry) => {
  const { control, element } = await setup(entry);
  control.setValue(entry.on);
  await vi.waitFor(() => expect(element[entry.property]).toBe(entry.on));
  expect(control.pristine).toBe(true);
  control.setValue(entry.off);
  await vi.waitFor(() => expect(element[entry.property]).toBe(entry.off));

  const reported: unknown[] = [];
  control.valueChanges.subscribe((value) => reported.push(value));
  await click(element);
  await vi.waitFor(() => expect(control.value).toBe(entry.clicked));
  // A toggle whose state the form wrote is controlled: it follows the form.
  await vi.waitFor(() => expect(element[entry.property]).toBe(entry.clicked));
  expect(reported).toEqual([entry.clicked]);

  control.reset();
  await vi.waitFor(() => expect(element[entry.property]).toBe(entry.off));
});

// Toggle button has no `required`; the switch reads its validity from
// `ElementInternals`, which the test DOM does not implement.
const REQUIRED_CASES = CASES.filter(({ tag }) => tag === 'war-checkbox' || tag === 'war-tri-state-checkbox');

test.each(REQUIRED_CASES)('$tag: a required control is invalid until the user sets it', async (entry) => {
  const { control, element } = await setup(entry, true);
  await vi.waitFor(() => expect(control.valid).toBe(false));
  // The tri-state goes through indeterminate, which is not a choice yet.
  await click(element);
  if (entry.clicked !== entry.on) {
    await vi.waitFor(() => expect(element[entry.property]).toBe(entry.clicked));
    await click(element);
  }
  await vi.waitFor(() => expect(control.valid).toBe(true));
});
