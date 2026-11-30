import '@angular/compiler';
import '@warlockcode/warui';
import '@warlockcode/warui-themes/tokens.css';
import { bootstrapApplication } from '@angular/platform-browser';
import { Sample } from './dist/sample.js';

document
  .querySelector('#sample')
  .append(document.createElement('warui-sample'));
await bootstrapApplication(Sample);
