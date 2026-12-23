export type WarImageComparerMode =
  'slider' | 'side' | 'overlay' | 'difference' | 'lens' | 'toggle';

export interface WarImageComparerPair {
  before: string;
  after: string;
  name?: string;
  status?: 'approved' | 'rejected';
}

export interface WarImageComparerNote {
  x: number;
  y: number;
  text: string;
}

export interface WarImageComparerView {
  zoom: number;
  x: number;
  y: number;
  rotation: number;
  flip: boolean;
}

export const HOME_VIEW: WarImageComparerView = {
  zoom: 1,
  x: 0,
  y: 0,
  rotation: 0,
  flip: false,
};
