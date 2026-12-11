import '@angular/compiler';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import { afterEach, beforeAll, expect, test } from 'vitest';
import {
  WarChatTemplateDirective,
  WarChatTemplatesDirective,
} from '@warui/angular-test-entry';
import { WarChat } from '@warui/angular-test-generated/WarChat.js';
import '@warlockcode/warui/components/chat/war-chat';

const messages = (temp: number) => [
  {
    id: 'a1',
    role: 'assistant',
    status: 'complete',
    parts: [
      { type: 'tool', name: 'get_weather', state: 'done', input: { city: 'Lima' }, output: { temp } },
      { type: 'custom', kind: 'badge', data: { text: 'hello' } },
    ],
  },
];

class Host {
  readonly list = signal<unknown[]>(messages(20));
}
Component({
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [WarChat, WarChatTemplatesDirective, WarChatTemplateDirective],
  template: `
    <war-chat-angular warChatTemplates [messages]="list()">
      <ng-template warChatTool="get_weather" let-output="output" let-input="input"
        ><span class="wx">{{ input.city }}: {{ output.temp }}</span></ng-template
      >
      <ng-template warChatPart="badge" let-data="data"
        ><b class="badge">{{ data.text }}</b></ng-template
      >
    </war-chat-angular>
  `,
})(Host);

beforeAll(() => {
  try {
    TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
  } catch {
    // Already initialized by another suite in the same worker.
  }
});
afterEach(() => {
  TestBed.resetTestingModule();
  document.body.replaceChildren();
});

const settle = async (f: { detectChanges(): void; whenStable(): Promise<unknown> }) => {
  f.detectChanges();
  await f.whenStable();
  await new Promise((r) => setTimeout(r, 0));
  f.detectChanges();
};

test('CHAT-A13-F03: templates become part and tool renderers on the chat element', async () => {
  const fixture = TestBed.createComponent(Host);
  await settle(fixture);
  await settle(fixture);
  const chat = (fixture.nativeElement as HTMLElement).querySelector('war-chat') as HTMLElement & {
    partRenderers?: Record<string, unknown>;
    toolRenderers?: Record<string, unknown>;
  };
  expect(Object.keys(chat.toolRenderers ?? {})).toEqual(['get_weather']);
  expect(Object.keys(chat.partRenderers ?? {})).toEqual(['badge']);
});

test('CHAT-A13-F03: a renderer runs the template with the tool input and output and updates in place', async () => {
  const fixture = TestBed.createComponent(Host);
  await settle(fixture);
  await settle(fixture);
  const chat = (fixture.nativeElement as HTMLElement).querySelector('war-chat') as unknown as HTMLElement & {
    toolRenderers: Record<string, (c: unknown) => HTMLElement>;
  };
  const ctx = (temp: number) => ({
    message: { id: 'a1' },
    index: 0,
    part: { type: 'tool', name: 'get_weather', input: { city: 'Lima' }, output: { temp } },
    streaming: false,
  });
  const first = chat.toolRenderers['get_weather']!(ctx(20));
  expect(first.querySelector('.wx')!.textContent).toBe('Lima: 20');
  const second = chat.toolRenderers['get_weather']!(ctx(25));
  expect(second).toBe(first);
  expect(first.querySelector('.wx')!.textContent).toBe('Lima: 25');
});
