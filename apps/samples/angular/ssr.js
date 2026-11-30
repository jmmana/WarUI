import '@angular/compiler';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  provideServerRendering,
  renderApplication,
} from '@angular/platform-server';
import { Sample } from './dist/sample.js';

const html = await renderApplication(
  (context) =>
    bootstrapApplication(
      Sample,
      { providers: [provideServerRendering()] },
      context,
    ),
  {
    document:
      '<!doctype html><html lang="en"><body><warui-sample></warui-sample></body></html>',
    url: '/',
  },
);
process.stdout.write(html);
