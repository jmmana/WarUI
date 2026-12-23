export interface PropertyModel {
  name: string;
  type: string;
  attribute?: string;
}

export interface EventModel {
  name: string;
  callback: string;
  type: string;
}

/** A property the user can change, with the event that reports the change. */
export interface TwoWayModel {
  property: 'value' | 'open' | 'opened';
  event: string;
  /** Set when the event detail is an object and the two-way value is this key. */
  detailKey?: 'value';
}

export interface ElementModel {
  model?: TwoWayModel;
  name: string;
  tag: string;
  properties: PropertyModel[];
  events: EventModel[];
  slots: string[];
  formAssociated: boolean;
  nativeModule?: string;
  /** Package subpath whose import registers the element. */
  registration?: string;
  eventMap?: string;
}

export interface Field {
  name: string;
  kind: string;
  type?: { text: string };
  attribute?: string;
  default?: string;
  static?: boolean;
  privacy?: string;
  readonly?: boolean;
}

export interface Declaration {
  name: string;
  tagName?: string;
  members?: Field[];
  attributes?: { name: string; fieldName?: string }[];
  events?: { name: string; type?: { text: string } }[];
  slots?: { name: string }[];
  waruiFormAssociated?: boolean;
}

export interface Manifest {
  modules: { path?: string; declarations?: Declaration[] }[];
}
