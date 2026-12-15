/**
 * Spanish texts for the elements that read `base/messages`. Import it once,
 * before the first render, to show Spanish without an asynchronous load:
 *
 * ```ts
 * import '@warlockcode/warui/locales/es';
 * ```
 *
 * Elements that still use `LocalizeController` load Spanish on their own.
 */
import { es as kit } from '@warlockcode/warui-core/i18n/messages/kit';
import { es as carousel } from '@warlockcode/warui-core/i18n/messages/carousel';
import { es as dashboardLayout } from '@warlockcode/warui-core/i18n/messages/dashboard-layout';
import { es as dockManager } from '@warlockcode/warui-core/i18n/messages/dock-manager';
import { es as gridSystem } from '@warlockcode/warui-core/i18n/messages/grid-system';
import { es as imageComparer } from '@warlockcode/warui-core/i18n/messages/image-comparer';
import { es as imageViewer } from '@warlockcode/warui-core/i18n/messages/image-viewer';
import { es as masonry } from '@warlockcode/warui-core/i18n/messages/masonry';
import { es as megaMenu } from '@warlockcode/warui-core/i18n/messages/mega-menu';
import { es as resizableBox } from '@warlockcode/warui-core/i18n/messages/resizable-box';
import { es as signaturePad } from '@warlockcode/warui-core/i18n/messages/signature-pad';
import { es as splitter } from '@warlockcode/warui-core/i18n/messages/splitter';
import { es as stepper } from '@warlockcode/warui-core/i18n/messages/stepper';
import { es as tour } from '@warlockcode/warui-core/i18n/messages/tour';
import { registerMessages } from '../base/messages.js';

const spanish = {
  kit,
  carousel,
  'dashboard-layout': dashboardLayout,
  'dock-manager': dockManager,
  'grid-system': gridSystem,
  'image-comparer': imageComparer,
  'image-viewer': imageViewer,
  masonry,
  'mega-menu': megaMenu,
  'resizable-box': resizableBox,
  'signature-pad': signaturePad,
  splitter,
  stepper,
  tour,
};

for (const [component, strings] of Object.entries(spanish))
  registerMessages(component, 'es', strings);
