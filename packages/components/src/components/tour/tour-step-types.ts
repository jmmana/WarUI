
export type WarTourPlacement = 'top' | 'bottom' | 'start' | 'end' | 'center';

export type WarTourShape = 'rect' | 'circle' | 'path';

export type WarTourTarget = string | Element | (() => Element | null) | null;

export interface WarTourRule {
  role?: string | readonly string[];
  flag?: string;
  exists?: string;
  equals?: Record<string, string | number | boolean>;
  from?: string;
  until?: string;
}

export interface WarTourField {
  name: string;
  label: string;
  type?: 'text' | 'email' | 'select' | 'checkbox';
  options?: readonly string[];
  required?: boolean;
}

export interface WarTourStep {
  id?: string;
  title?: string;
  text?: string;
  markdown?: string;
  target?: WarTourTarget;
  targets?: readonly WarTourTarget[];
  placement?: WarTourPlacement;
  align?: 'start' | 'center' | 'end';
  type?: 'card' | 'modal' | 'banner';
  when?: WarTourRule;
  next?: string;
  branches?: readonly { label: string; next: string }[];
  waitFor?: string | (() => Promise<unknown>);
  timeout?: number;
  onMissing?: 'skip' | 'center' | 'stop';
  padding?: number;
  shape?: WarTourShape;
  path?: string;
  pulse?: boolean;
  interactive?: boolean;
  advanceOn?: string;
  advanceWhen?: { minLength?: number; pattern?: string; checked?: boolean };
  hint?: string;
  delay?: number;
  route?: string;
  section?: string;
  image?: string;
  video?: string;
  alt?: string;
  icon?: string;
  entrance?: 'fade' | 'slide' | 'scale' | 'none';
  actions?: readonly { id: string; label: string }[];
  form?: readonly WarTourField[];
  shortcut?: readonly string[];
  link?: { href: string; label: string };
  footer?: string;
  slot?: string;
  list?: readonly string[];
}

export interface WarTourDefinition {
  steps: readonly WarTourStep[];
  title?: string;
  version?: string;
  requires?: readonly string[];
  audience?: WarTourRule;
  priority?: number;
  from?: string;
  until?: string;
  maxViews?: number;
  page?: string;
}

export interface WarTourContext {
  role?: string;
  flags?: readonly string[];
  values?: Record<string, string | number | boolean>;
}

export interface WarTourBox {
  x: number;
  y: number;
  width: number;
  height: number;
}
