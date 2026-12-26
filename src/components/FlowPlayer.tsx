import React, { useEffect, useState } from 'react';
import { useApp } from '../i18n';
import { CLASSIC_FLOW, BLE_FLOW } from '../data/flows';
import type { FlowDefinition } from '../data/types';
import { IconNext, IconPause, IconPlay, IconPrev, IconReset } from './Icons';
import { SectionHead, TermLinks } from './shared';

const SequenceDiagram: React.FC<{
  flow: FlowDefinition;
  index: number;
  onSelect: (i: number) => void;
}> = ({ flow, index, onSelect }) => {
  const { L, t } = useApp();
  const W = 760;
  const top = 74;
  const row = 29;
  const H = top + flow.steps.length * row + 24;
  const xA = 190;
  const xB = 570;

  return (
    <svg className="timeline-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t('flowTimeline')}>
      <defs>
        <marker id="arrow-dim" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0 0 8 4 0 8Z" fill="var(--border-strong)" />
        </marker>
        <marker id="arrow-active" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto">
          <path d="M0 0 9 4.5 0 9Z" fill="var(--brand)" />
        </marker>
      </defs>

      {/* Actor headers */}
      <rect className="timeline-actor-box" x="100" y="8" width="180" height="34" rx="9" />
      <text className="timeline-actor-text" x="190" y="30" textAnchor="middle">{L(flow.actorA)}</text>
      <rect className="timeline-actor-box" x="480" y="8" width="180" height="34" rx="9" />
      <text className="timeline-actor-text" x="570" y="30" textAnchor="middle">{L(flow.actorB)}</text>

      {/* Lifelines */}
      <line className="timeline-lane" x1={xA} y1="42" x2={xA} y2={H - 12} />
      <line className="timeline-lane" x1={xB} y1="42" x2={xB} y2={H - 12} />

      {flow.steps.map((step, i) => {
        const y = top + i * row;
        const active = i === index;
        const fromX = step.from === 'A' ? xA : xB;
        const toX = step.to === 'A' ? xA : xB;
        const broadcast = step.direction === 'broadcast';
        const startX = broadcast ? xB : fromX;
        const endX = broadcast ? xA : toX;
        const labelX = (startX + endX) / 2;
        const color = active ? 'var(--brand)' : 'var(--border-strong)';
        const shortPacket = step.packet.length > 38 ? step.packet.slice(0, 36) + '…' : step.packet;

        return (
          <g
            key={step.id}
            className="timeline-step-node"
            onClick={() => onSelect(i)}
            style={{ cursor: 'pointer' }}
          >
            <rect x="12" y={y - 13} width={W - 24} height={row - 3} rx="6" fill={active ? 'var(--brand-soft)' : 'transparent'} />
            <circle cx="36" cy={y} r="10" fill={active ? 'var(--brand)' : 'var(--bg-subtle)'} stroke={active ? 'var(--brand)' : 'var(--border)'} />
            <text x="36" y={y + 3.5} textAnchor="middle" fontSize="10" fontWeight="700" fill={active ? '#fff' : 'var(--text-muted)'}>
              {i + 1}
            </text>
            <line
              x1={startX}
              y1={y}
              x2={endX + (startX > endX ? 8 : -8)}
              y2={y}
              stroke={color}
              strokeWidth={active ? 2.4 : 1.4}
              strokeDasharray={broadcast ? '5 4' : undefined}
              markerEnd={active ? 'url(#arrow-active)' : 'url(#arrow-dim)'}
            />
            {active && (
              <circle r="4.5" fill="var(--brand)">
                <animateMotion
                  dur="1.1s"
                  repeatCount="indefinite"
                  path={`M ${startX} ${y} L ${endX} ${y}`}
                />
              </circle>
            )}
            <text
              className={`timeline-packet ${active ? 'active' : ''}`}
              x={labelX}
              y={y - 7}
              textAnchor="middle"
            >
              {shortPacket}
            </text>
            <text x="700" y={y + 3.5} fontSize="9.5" fill="var(--text-faint)" fontFamily="monospace">
              {step.layer.split(' ')[0]}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export const FlowPlayer: React.FC = () => {
  const { t, L } = useApp();
  const [tech, setTech] = useState<'classic' | 'le'>('le');
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const flow = tech === 'classic' ? CLASSIC_FLOW : BLE_FLOW;
  const step = flow.steps[index];

  useEffect(() => {
    setPlaying(false);
    setIndex(0);
  }, [tech]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (index < flow.steps.length - 1) {
        setIndex((i) => i + 1);
      } else {
        setPlaying(false);
      }
    }, step.durationMs / speed);
    return () => window.clearTimeout(timer);
  }, [playing, index, speed, flow, step.durationMs]);

  const go = (i: number) => {
    setPlaying(false);
    setIndex(Math.max(0, Math.min(flow.steps.length - 1, i)));
  };

  return (
    <section className="section" id="flow">
      <SectionHead id="flow" kicker="secFlow" title="flowTitle" desc="flowDesc" />

      <div className="flow-topbar">
        <div className="seg" role="tablist">
          <button type="button" role="tab" aria-selected={tech === 'classic'} className={tech === 'classic' ? 'on' : ''} onClick={() => setTech('classic')}>
            <span className="badge classic" style={{ padding: '1px 6px', fontSize: 10 }}>BR/EDR</span> {t('flowClassic')}
          </button>
          <button type="button" role="tab" aria-selected={tech === 'le'} className={tech === 'le' ? 'on' : ''} onClick={() => setTech('le')}>
            <span className="badge le" style={{ padding: '1px 6px', fontSize: 10 }}>BLE</span> {t('flowLe')}
          </button>
        </div>
        <div className="flow-controls">
          <button type="button" className="btn sm" onClick={() => go(index - 1)} disabled={index === 0} title={t('flowPrev')}><IconPrev /></button>
          <button type="button" className="btn sm primary" onClick={() => {
            if (index === flow.steps.length - 1 && !playing) setIndex(0);
            setPlaying((p) => !p);
          }}>
            {playing ? <IconPause /> : <IconPlay />} {playing ? t('flowPause') : t('flowPlay')}
          </button>
          <button type="button" className="btn sm" onClick={() => go(index + 1)} disabled={index === flow.steps.length - 1} title={t('flowNext')}><IconNext /></button>
          <button type="button" className="btn sm" onClick={() => go(0)} title={t('flowReset')}><IconReset /></button>
          <div className="seg" role="group" aria-label={t('flowSpeed')}>
            {[0.5, 1, 2].map((s) => (
              <button key={s} type="button" className={speed === s ? 'on' : ''} onClick={() => setSpeed(s)}>{s}x</button>
            ))}
          </div>
        </div>
      </div>

      <div className="flow-progress">
        <div className="progress-track">
          {flow.steps.map((s, i) => (
            <button
              key={s.id}
              type="button"
              className={`progress-seg ${i < index ? 'done' : ''} ${i === index ? 'current' : ''}`}
              onClick={() => go(i)}
              aria-label={`${t('flowStep')} ${i + 1}: ${L(s.title)}`}
            />
          ))}
        </div>
        <div className="progress-meta">
          <span>{t('flowStep')} <strong>{index + 1}</strong> {t('flowOf')} {flow.steps.length} — {L(step.title)}</span>
          <span>{L(flow.subtitle)}</span>
        </div>
      </div>

      <div className="flow-body">
        <div className="card timeline-card">
          <SequenceDiagram flow={flow} index={index} onSelect={go} />
        </div>
        <div className="card flow-detail-card" key={step.id}>
          <div className="flow-phase">{step.phase ? L(step.phase) : ''}</div>
          <h3 className="packet-fly">{L(step.title)}</h3>
          <p className="flow-summary">{L(step.summary)}</p>
          <p className="flow-explain">{L(step.detail)}</p>

          <div className="meta-grid">
            <div className="meta-item">
              <div className="meta-k">{t('flowPacket')}</div>
              <div className="meta-v">{step.packet}</div>
            </div>
            <div className="meta-item">
              <div className="meta-k">{t('flowLayer')}</div>
              <div className="meta-v">{step.layer}</div>
            </div>
            <div className="meta-item" style={{ gridColumn: '1 / -1' }}>
              <div className="meta-k">{t('flowChannel')}</div>
              <div className="meta-v">{L(step.channel)}</div>
            </div>
          </div>

          {step.fields && step.fields.length > 0 && (
            <>
              <div className="sub-label" style={{ marginTop: 4 }}>{t('flowFields')}</div>
              <div className="field-table">
                {step.fields.map((f) => (
                  <div className="field-row" key={f.name}>
                    <b>{f.name}</b>
                    <code>{f.value}</code>
                    <span>{L(f.note)}</span>
                  </div>
                ))}
              </div>
            </>
          )}

          <div>
            <div className="sub-label">{t('flowTerms')}</div>
            <div className="chip-row"><TermLinks ids={step.terms} /></div>
          </div>
        </div>
      </div>

      <div className="flow-note">
        <strong>{t('flowNote')}：</strong>{L(flow.note)}
      </div>
    </section>
  );
};
