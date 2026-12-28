import type { Loc } from './types';
import type { PageId } from '../router';
import { CLASSIC_STACK, LE_STACK } from './stack';
import { CLASSIC_FLOW, BLE_FLOW } from './flows';
import { PACKETS } from './packets';
import { COMPARISON } from './compare';

export type RefKind = 'flow' | 'stack' | 'packet' | 'compare';

export interface TermRef {
  kind: RefKind;
  page: PageId;
  label: Loc;
}

const REFS: Record<string, TermRef[]> = {};

function add(id: string, ref: TermRef) {
  if (!REFS[id]) REFS[id] = [];
  if (!REFS[id].some((r) => r.kind === ref.kind && r.label.zh === ref.label.zh)) {
    REFS[id].push(ref);
  }
}

for (const flow of [CLASSIC_FLOW, BLE_FLOW]) {
  for (const step of flow.steps) {
    for (const id of step.terms) add(id, { kind: 'flow', page: 'flow', label: step.title });
  }
}
for (const layer of [...CLASSIC_STACK, ...LE_STACK]) {
  for (const id of layer.terms) add(id, { kind: 'stack', page: 'stack', label: layer.name });
}
for (const packet of PACKETS) {
  for (const id of packet.terms) add(id, { kind: 'packet', page: 'packet', label: packet.title });
}
for (const row of COMPARISON) {
  for (const id of row.terms ?? []) add(id, { kind: 'compare', page: 'compare', label: row.dimension });
}

export const TERM_REFS = REFS;
