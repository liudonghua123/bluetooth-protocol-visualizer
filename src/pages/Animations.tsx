import React, { useEffect, useState } from 'react';
import { useApp } from '../i18n';
import { toHash, useRoute } from '../router';
import { SectionHead, TermLinks } from '../components/shared';
import { AnimStage, useTicker, type AnimMeta } from './anim/common';
import {
  stateMachineMeta, StateMachineVisual,
  connectionMeta, ConnectionVisual,
  advertisingMeta, AdvertisingVisual,
} from './anim/visuals1';
import {
  encapsulationMeta, EncapsulationVisual,
  pairingMeta, PairingVisual,
  modulationMeta, ModulationVisual,
} from './anim/visuals2';

interface Demo {
  meta: AnimMeta;
  Visual: React.FC<{ tick: number }>;
  terms: string[];
}

const DEMOS: Demo[] = [
  { meta: stateMachineMeta, Visual: StateMachineVisual, terms: ['gap', 'advchannel', 'connectreq', 'll', 'hci', 'smp'] },
  { meta: connectionMeta, Visual: ConnectionVisual, terms: ['conninterval', 'slavelatency', 'supervisiontimeout', 'anchoring', 'll', 'dutycycle'] },
  { meta: advertisingMeta, Visual: AdvertisingVisual, terms: ['advchannel', 'advind', 'advertising', 'ad', 'afh', 'addresstype'] },
  { meta: encapsulationMeta, Visual: EncapsulationVisual, terms: ['att', 'gatt', 'l2cap', 'll', 'lephy', 'crc', 'aesccm'] },
  { meta: pairingMeta, Visual: PairingVisual, terms: ['smp', 'lesc', 'bond', 'aesccm', 'mitm', 'irk'] },
  { meta: modulationMeta, Visual: ModulationVisual, terms: ['gfsks', 'lephy', 'ism', 'codedphy'] },
];

export const Animations: React.FC = () => {
  const { t, L } = useApp();
  const route = useRoute();
  const [active, setActive] = useState(() => Math.max(0, DEMOS.findIndex((d) => d.meta.id === route.term)));

  useEffect(() => {
    if (!route.term) return;
    const index = DEMOS.findIndex((d) => d.meta.id === route.term);
    if (index >= 0) setActive(index);
  }, [route.term]);

  const demo = DEMOS[active];
  const ticker = useTicker(demo.meta.count, demo.meta.tickMs ?? 1150, demo.meta.id);
  const Icon = demo.meta.icon;

  return (
    <section className="section" id="animations">
      <SectionHead id="animations" kicker="secAnimations" title="animTitle" desc="animDesc" />
      <div className="anim-tabs">
        {DEMOS.map((d, i) => {
          const I = d.meta.icon;
          return (
            <button
              key={d.meta.id}
              type="button"
              className={`anim-tab ${active === i ? 'on' : ''}`}
              onClick={() => {
                setActive(i);
                window.history.replaceState(null, '', toHash('animations', d.meta.id));
              }}
            >
              <I size={15} />
              <span>{L(d.meta.title)}</span>
              <small>{d.meta.count}</small>
            </button>
          );
        })}
      </div>
      <AnimStage
        meta={demo.meta}
        ticker={ticker}
        aside={
          <div className="anim-aside">
            <div className="sub-label">{t('glossaryRelated')}</div>
            <div className="chip-row"><TermLinks ids={demo.terms} /></div>
          </div>
        }
      >
        <div className="anim-visual-head">
          <span className="anim-visual-icon"><Icon size={15} /></span>
          <span>{L(demo.meta.title)}</span>
          <span className="anim-hint">{t('animHint')}</span>
        </div>
        <demo.Visual tick={ticker.tick} />
      </AnimStage>
    </section>
  );
};
