import '@angular/compiler';
import '@warlockcode/warui';
import '@warlockcode/warui-themes/tokens.css';
import { bootstrapApplication } from '@angular/platform-browser';
import { FormsSample } from './dist/forms.js';

await bootstrapApplication(FormsSample);
