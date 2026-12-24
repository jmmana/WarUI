import '@angular/compiler';
import '@warlockcode/warui';
import '@warlockcode/warui-themes/tokens.css';
import { platformBrowser } from '@angular/platform-browser';
import { SampleModule } from './dist/module.js';

await platformBrowser().bootstrapModule(SampleModule);
