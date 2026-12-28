export interface Loc {
  zh: string;
  en: string;
}

export type Tech = 'classic' | 'le';

export interface StackLayer {
  id: string;
  tech: Tech;
  index: number;
  name: Loc;
  abbr: string;
  role: Loc;
  detail: Loc;
  duties: Loc[];
  pdus: string[];
  terms: string[];
  accent: 'classic' | 'le' | 'shared';
}

export type Actor = 'A' | 'B';

export interface FlowStep {
  id: string;
  phase: Loc;
  title: Loc;
  summary: Loc;
  detail: Loc;
  from: Actor;
  to: Actor;
  packet: string;
  layer: string;
  channel: Loc;
  direction: 'request' | 'response' | 'broadcast' | 'internal';
  durationMs: number;
  fields?: { name: string; value: string; note: Loc }[];
  terms: string[];
}

export interface FlowDefinition {
  tech: Tech;
  title: Loc;
  subtitle: Loc;
  actorA: Loc;
  actorB: Loc;
  note: Loc;
  steps: FlowStep[];
}

export type TermCategory =
  | 'radio'
  | 'link'
  | 'host'
  | 'security'
  | 'gatt'
  | 'classic'
  | 'measurement';

export interface TermValue {
  k: string;
  v: Loc;
}

export interface TermDeep {
  layer: Loc;
  spec: string;
  why: Loc;
  mechanism: Loc[];
  values: TermValue[];
  pitfalls: Loc[];
  analogy?: Loc;
}

export interface Term {
  id: string;
  abbr: string;
  name: Loc;
  category: TermCategory;
  tech: Tech | 'both';
  short: Loc;
  detail: Loc;
  example?: Loc;
  related?: string[];
}

export interface CompareRow {
  dimension: Loc;
  classic: Loc;
  le: Loc;
  terms?: string[];
}

export interface PacketField {
  name: Loc;
  bits: string;
  size: string;
  desc: Loc;
}

export interface PacketSpec {
  id: string;
  title: Loc;
  tech: Tech | 'both';
  layer: string;
  note: Loc;
  fields: PacketField[];
  terms: string[];
  hex: string;
}

export interface GattCharacteristic {
  id: string;
  name: Loc;
  uuid: string;
  handle: string;
  permissions: ('read' | 'write' | 'notify' | 'indicate')[];
  format: Loc;
  initialValue: string;
  simulate?: 'heartRate' | 'battery' | 'led' | 'text';
}

export interface GattService {
  id: string;
  name: Loc;
  uuid: string;
  handleRange: string;
  characteristics: GattCharacteristic[];
}
