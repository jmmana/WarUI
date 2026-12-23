import '@angular/compiler';
import { Component, type Type } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import { afterEach, beforeAll } from 'vitest';
import { runTypedCases, type Answer, type TypedField } from '../../components/src/test-support/typed-fields.js';

beforeAll(() => {
  TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
});
let fixture: ComponentFixture<unknown> | undefined;
afterEach(() => {
  fixture = undefined;
  TestBed.resetTestingModule();
});

async function mount(field: TypedField, answer: Answer) {
  await import(/* @vite-ignore */ `../../components/src/components/${field.module}.js`);
  const wrappers = (await import(/* @vite-ignore */ `@warui/angular-test-generated/${field.name}.js`)) as Record<string, Type<unknown>>;
  const control = new FormControl('ab');
  let previous = 'ab';
  control.valueChanges.subscribe((next) => {
    // A late echo has no meaning here: the control already holds the new value.
    if (answer === 'upper') control.setValue(next!.toUpperCase(), { emitEvent: false });
    if (answer === 'refuse') control.setValue(previous, { emitEvent: false });
    else previous = next!;
  });
  class Host {
    readonly control = control;
  }
  Component({
    standalone: true,
    imports: [ReactiveFormsModule, wrappers[field.name]!],
    template: `<${field.tag}-angular [formControl]="control" label="${field.name}"></${field.tag}-angular>`,
  })(Host);
  fixture = TestBed.createComponent(Host);
  fixture.autoDetectChanges();
  await fixture.whenStable();
  return {
    host: (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(field.tag)!,
    model: () => control.value!,
    set: (next: string) => {
      previous = next;
      control.setValue(next);
    },
    tick: () => fixture!.detectChanges(),
  };
}

runTypedCases(mount);
