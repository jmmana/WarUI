import '@angular/compiler';
import '@warlockcode/warui';
import '@warlockcode/warui-themes/tokens.css';
import {
  bootstrapApplication,
  provideClientHydration,
} from '@angular/platform-browser';
import { HydrateSample } from './dist/hydrate.js';

const fromServer = document.querySelector('war-button');
await bootstrapApplication(HydrateSample, {
  providers: [provideClientHydration()],
});
// Hydration keeps the server's node; a fresh render would replace it.
document.body.dataset.reused = String(
  fromServer === document.querySelector('war-button'),
);
