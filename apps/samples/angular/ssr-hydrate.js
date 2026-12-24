// Prints the server response of the hydration sample.
import '@angular/compiler';
import {
  bootstrapApplication,
  provideClientHydration,
} from '@angular/platform-browser';
import {
  provideServerRendering,
  renderApplication,
} from '@angular/platform-server';
import { HydrateSample } from './dist/hydrate.js';

// An Angular CLI build sets this; here nothing else does.
globalThis.ngServerMode = true;
const providers = [provideClientHydration(), provideServerRendering()];
process.stdout.write(
  await renderApplication(
    (context) => bootstrapApplication(HydrateSample, { providers }, context),
    {
      document:
        '<!doctype html><html lang="en"><head><title>Hydration</title></head><body><warui-hydrate></warui-hydrate><script type="module" src="./main-hydrate.js"></script></body></html>',
      url: '/',
    },
  ),
);
