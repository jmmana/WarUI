import {
  createDashboardLanguage,
  type DashboardLanguage,
  type DashboardLanguageOptions,
} from '@warlockcode/warui/components/dashboard-layout/dashboard-language';
import {
  liveDashboard,
  type LiveContext,
  type LiveSpec,
} from './dashboard-live.js';

export type LanguageLive = LiveContext & {
  language: DashboardLanguage;
  /** A labelled text field, or a text area. */
  field(
    label: string,
    value: string,
    onInput: (value: string) => void,
    isLong?: boolean,
  ): HTMLInputElement | HTMLTextAreaElement;
  /** A block under the dashboard the example writes into. */
  panel(): HTMLElement;
};

export interface LanguageSpec extends Omit<LiveSpec, 'setup'> {
  options?: (ctx: LiveContext) => DashboardLanguageOptions;
  isEditing?: boolean;
  setup?: (ctx: LanguageLive) => unknown;
}

/** Sample catalogs, each written for the examples. */
export const sampleCatalogs: Record<string, Record<string, string>> = {
  en: {},
  fr: {
    dashLabel: 'Tableau de bord',
    dashRole: 'tableau de bord',
    dashMovable: 'panneau déplaçable',
    dashGrip: 'Déplacer {title}',
    dashHandle: 'Redimensionner {title}',
    dashHandle_se: 'Redimensionner {title} vers la fin',
    dashMoved: '{title} déplacé en colonne {x}, ligne {y}',
    dashKeySpace: 'Espace',
    dashKeyArrows: 'Flèches',
  },
  de: {
    dashLabel: 'Übersicht',
    dashGrip: '{title} verschieben',
    dashHandle_se: 'Größe von {title} zum Ende hin ändern',
    dashMoved: '{title} nach Spalte {x}, Zeile {y} verschoben',
    dashMore: 'Weitere Aktionen',
    dashKeySpace: 'Leertaste',
    dashKeyArrows: 'Pfeiltasten',
    dashKeyShift: 'Umschalt',
    dashKeyCtrl: 'Strg',
    dashKeyEnter: 'Eingabe',
  },
};

/** A live dashboard with the language rules on it. */
export function liveLanguage(
  featureId: string,
  title: string,
  description: string,
  spec: LanguageSpec,
) {
  return liveDashboard(featureId, title, description, {
    ...spec,
    code: `const language = createDashboardLanguage(el, ${spec.code});`,
    async setup(ctx) {
      await ctx.s.updateComplete;
      if (spec.isEditing !== false) ctx.s.editable = true;
      const language = createDashboardLanguage(
        ctx.s,
        spec.options?.(ctx) ?? {},
      );
      const { doc, stage } = ctx;
      await spec.setup?.({
        ...ctx,
        language,
        field(label, value, onInput, isLong = false) {
          const input = doc.createElement(isLong ? 'textarea' : 'input');
          input.value = value;
          input.addEventListener('input', () => onInput(input.value));
          const wrap = doc.createElement('label');
          wrap.append(`${label} `, input);
          stage.prepend(wrap);
          return input;
        },
        panel() {
          const node = doc.createElement('div');
          stage.append(node);
          return node;
        },
      });
    },
  });
}
