import React, { useState } from 'react';
import { useApp } from '../i18n';
import { PACKETS } from '../data/packets';
import { SectionHead, TermLinks } from './shared';

const COLORS = ['#0A6CFF', '#7355F7', '#12A8A0', '#E08416', '#E5484D', '#3B82F6', '#8B5CF6'];

export const PacketInspector: React.FC = () => {
  const { t, L } = useApp();
  const [selectedId, setSelectedId] = useState(PACKETS[0].id);
  const [activeField, setActiveField] = useState<number | null>(null);
  const spec = PACKETS.find((p) => p.id === selectedId) || PACKETS[0];

  return (
    <section className="section" id="packet">
      <SectionHead id="packet" kicker="secPacket" title="packetTitle" desc="packetDesc" />
      <div className="tabs" role="tablist">
        {PACKETS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={p.id === selectedId}
            className={`tab ${p.id === selectedId ? 'on' : ''}`}
            onClick={() => { setSelectedId(p.id); setActiveField(null); }}
          >
            {L(p.title)}
          </button>
        ))}
      </div>

      <div className="card packet-layout" key={spec.id}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span className={`badge ${spec.tech}`}>{spec.layer}</span>
          <h3 style={{ margin: 0, fontSize: 17, fontWeight: 760 }}>{L(spec.title)}</h3>
        </div>
        <p className="card-note" style={{ marginTop: 8 }}>{L(spec.note)}</p>

        <div className="sub-label">{t('packetBytes')}</div>
        <div className="packet-strip">
          {spec.fields.map((f, i) => {
            const color = COLORS[i % COLORS.length];
            return (
              <button
                type="button"
                key={i}
                className={`packet-seg ${activeField === i ? 'on' : ''}`}
                style={{ '--seg-color': color } as React.CSSProperties}
                onClick={() => setActiveField(activeField === i ? null : i)}
              >
                <div className="packet-seg-name">{L(f.name)}</div>
                <div className="packet-seg-size">{f.size} · {f.bits} b</div>
              </button>
            );
          })}
        </div>

        <div className="packet-fields">
          {spec.fields.map((f, i) => {
            const color = COLORS[i % COLORS.length];
            return (
              <div
                className={`packet-field ${activeField === i ? 'on' : ''}`}
                key={i}
                onClick={() => setActiveField(activeField === i ? null : i)}
                style={{ cursor: 'pointer' }}
              >
                <i className="dot" style={{ background: color }} />
                <strong>{L(f.name)}</strong>
                <span className="bits">{f.bits} bits / {f.size}</span>
                <span className="desc">{L(f.desc)}</span>
              </div>
            );
          })}
        </div>

        <div className="sub-label">{t('packetHex')}</div>
        <pre className="hex-box">{spec.hex}</pre>

        <div className="sub-label">{t('stackRelated')}</div>
        <div className="chip-row"><TermLinks ids={spec.terms} /></div>
      </div>
    </section>
  );
};
