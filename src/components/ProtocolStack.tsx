import React, { useState } from 'react';
import { useApp } from '../i18n';
import { CLASSIC_STACK, LE_STACK } from '../data/stack';
import type { StackLayer } from '../data/types';
import { SectionHead, TermLinks } from './shared';

export const ProtocolStack: React.FC = () => {
  const { t, L } = useApp();
  const [selected, setSelected] = useState<StackLayer>(LE_STACK[1]); // LL

  const renderColumn = (title: string, badge: string, layers: StackLayer[], tech: 'classic' | 'le') => (
    <div className="card stack-column">
      <div className="stack-column-head">
        <span className={`badge ${tech}`}>{badge}</span>
        <strong style={{ fontSize: 13 }}>{title}</strong>
      </div>
      <div className="stack-layers">
        {[...layers].reverse().map((layer) => (
          <button
            key={layer.id}
            type="button"
            className={`layer-btn ${layer.accent === 'le' ? 'le' : layer.accent === 'shared' ? 'shared' : ''} ${selected.id === layer.id ? 'selected' : ''}`}
            onClick={() => setSelected(layer)}
          >
            <span className="layer-abbr">{layer.abbr}</span>
            <span>
              <span className="layer-name" style={{ display: 'block' }}>{L(layer.name)}</span>
              <span className="layer-role" style={{ display: 'block' }}>{L(layer.role)}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <section className="section" id="stack">
      <SectionHead id="stack" kicker="secStack" title="stackTitle" desc="stackDesc" />
      <div className="stack-layout">
        {renderColumn(t('stackClassic'), 'BR / EDR', CLASSIC_STACK, 'classic')}
        {renderColumn(t('stackLe'), 'BLE', LE_STACK, 'le')}
      </div>
      <div className="card layer-detail" key={selected.id}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8, flexWrap: 'wrap' }}>
          <span className={`badge ${selected.tech}`}>{selected.abbr}</span>
          <h4>{L(selected.name)}</h4>
        </div>
        <p>{L(selected.detail)}</p>
        <div className="sub-label">{t('stackDuties')}</div>
        <ul className="duty-list">
          {selected.duties.map((duty, i) => <li key={i}>{L(duty)}</li>)}
        </ul>
        <div className="sub-label">{t('stackPdus')}</div>
        <div className="chip-row">
          {selected.pdus.map((p) => <span className="pdu-chip" key={p}>{p}</span>)}
        </div>
        <div className="sub-label">{t('stackRelated')}</div>
        <div className="chip-row"><TermLinks ids={selected.terms} /></div>
      </div>
    </section>
  );
};
