import React from 'react';
import { useApp } from '../i18n';
import { CLASSIC_STACK, LE_STACK } from '../data/stack';
import { CLASSIC_FLOW, BLE_FLOW } from '../data/flows';
import { TERMS } from '../data/terms';
import { PACKETS } from '../data/packets';
import { PAGES, pageIcon } from '../router';
import { BluetoothGlyph, IconArrow, IconBolt } from './Icons';

const HeroVisual: React.FC = () => (
  <div className="hero-visual" aria-hidden="true">
    <svg viewBox="0 0 400 400" fill="none">
      <defs>
        <linearGradient id="coreGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0A6CFF" />
          <stop offset="100%" stopColor="#7355F7" />
        </linearGradient>
        <radialGradient id="coreGlow">
          <stop offset="0%" stopColor="#0A6CFF" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#0A6CFF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="200" cy="200" r="160" fill="url(#coreGlow)" />
      <circle className="hero-orbit" cx="200" cy="200" r="146" />
      <circle className="hero-orbit reverse" cx="200" cy="200" r="104" />
      <circle cx="200" cy="200" r="74" stroke="var(--brand)" strokeOpacity="0.22" strokeWidth="1.5" />

      {/* Orbiting pulse dots */}
      <circle r="4" fill="#0A6CFF">
        <animateMotion dur="12s" repeatCount="indefinite" path="M 346 200 A 146 146 0 1 1 54 200 A 146 146 0 1 1 346 200" />
      </circle>
      <circle r="3.5" fill="#7355F7">
        <animateMotion dur="9s" repeatCount="indefinite" path="M 200 96 A 104 104 0 1 0 199.9 96" />
      </circle>

      {/* Master Bluetooth node */}
      <g className="hero-node">
        <circle cx="200" cy="200" r="45" fill="url(#coreGrad)" />
        <circle cx="200" cy="200" r="55" stroke="var(--brand)" strokeOpacity="0.35" strokeWidth="1.5" />
        <g transform="translate(176 176) scale(2)" color="#fff">
          <BluetoothGlyph size={24} />
        </g>
      </g>

      {/* Classic nodes */}
      {[
        { x: 346, y: 200, label: 'BR/EDR', color: 'var(--classic)' },
        { x: 297, y: 303, label: 'SPP', color: 'var(--classic)' },
        { x: 103, y: 297, label: 'A2DP', color: 'var(--classic)' },
      ].map((n) => (
        <g className="hero-node" key={n.label}>
          <circle cx={n.x} cy={n.y} r="20" fill="var(--bg-solid)" stroke={n.color} strokeWidth="1.8" />
          <circle cx={n.x} cy={n.y} r="6" fill={n.color} />
          <text x={n.x} y={n.y + 34} textAnchor="middle" fontSize="10" fontWeight="700" fill={n.color} fontFamily="monospace">
            {n.label}
          </text>
        </g>
      ))}

      {/* LE nodes */}
      {[
        { x: 54, y: 200, label: 'LE PHY', color: 'var(--le)' },
        { x: 297, y: 97, label: 'GATT', color: 'var(--le)' },
        { x: 103, y: 103, label: 'ADV', color: 'var(--le)' },
      ].map((n) => (
        <g className="hero-node" key={n.label}>
          <circle cx={n.x} cy={n.y} r="20" fill="var(--bg-solid)" stroke={n.color} strokeWidth="1.8" />
          <circle cx={n.x} cy={n.y} r="6" fill={n.color} />
          <text x={n.x} y={n.y - 28} textAnchor="middle" fontSize="10" fontWeight="700" fill={n.color} fontFamily="monospace">
            {n.label}
          </text>
        </g>
      ))}
    </svg>
  </div>
);

export const Hero: React.FC = () => {
  const { t, goPage } = useApp();
  const stats = [
    { num: CLASSIC_STACK.length + LE_STACK.length, label: t('statLayers') },
    { num: CLASSIC_FLOW.steps.length + BLE_FLOW.steps.length, label: t('statSteps') },
    { num: TERMS.length, label: t('statTerms') },
    { num: PACKETS.length, label: t('statPackets') },
  ];


  return (
    <header className="hero">
      <div className="hero-grid">
        <div>
          <span className="hero-kicker"><IconBolt /> {t('heroKicker')}</span>
          <h1 className="hero-title">
            {t('heroTitle')}
            <span className="accent">.</span>
          </h1>
          <p className="hero-desc">{t('heroDesc')}</p>
          <div className="hero-actions">
            <button type="button" className="btn primary" onClick={() => goPage('stack')}>
              {t('heroExplore')} <IconArrow />
            </button>
            <button type="button" className="btn" onClick={() => goPage('flow')}>
              {t('heroFlow')}
            </button>
            <button type="button" className="btn" onClick={() => goPage('animations')}>
              {t('secAnimations')}
            </button>
          </div>
        </div>
        <HeroVisual />
      </div>
      <div className="stat-row">
        {stats.map((s) => (
          <div className="stat" key={s.label}>
            <div className="stat-num">{s.num}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>
    </header>
  );
};

export const PageMap: React.FC = () => {
  const { t, goPage } = useApp();
  return (
    <section className="section" id="page-map">
      <div className="section-head">
        <div className="kicker"><IconBolt size={12} /> {t('pageMap')}</div>
        <h2 className="section-title">{t('pageMap')}</h2>
        <p className="section-desc">{t('pageMapDesc')}</p>
      </div>
      <div className="page-map-grid">
        {PAGES.filter((p) => p.id !== 'home').map((p, i) => {
          const Icon = pageIcon(p.id);
          return (
            <button key={p.id} type="button" className="page-card" onClick={() => goPage(p.id)}>
              <span className="page-card-top">
                <span className="page-card-icon"><Icon /></span>
                <span className="page-card-num">{String(i + 1).padStart(2, '0')}</span>
              </span>
              <span className="page-card-title">{t(p.label)}</span>
              <span className="page-card-desc">{t(p.desc)}</span>
              <span className="page-card-arrow"><IconArrow /></span>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export const Overview: React.FC = () => {
  const { t } = useApp();
  return (
    <section className="section" id="overview">
      <div className="section-head">
        <div className="kicker"><IconBolt size={12} /> {t('secOverview')}</div>
        <h2 className="section-title">{t('overviewTitle')}</h2>
        <p className="section-desc">{t('overviewDesc')}</p>
      </div>
      <div className="overview-grid">
        <div className="card overview-card classic">
          <span className="badge classic">BR / EDR</span>
          <h3>{t('overviewClassic')}</h3>
          <p>{t('overviewClassicDesc')}</p>
          <div className="overview-metrics">
            <span className="metric-pill">79 × 1 MHz</span>
            <span className="metric-pill">1–3 Mbps</span>
            <span className="metric-pill">625 µs slot</span>
            <span className="metric-pill">Inquiry → Page</span>
          </div>
        </div>
        <div className="card overview-card le">
          <span className="badge le">BLE</span>
          <h3>{t('overviewLe')}</h3>
          <p>{t('overviewLeDesc')}</p>
          <div className="overview-metrics">
            <span className="metric-pill">40 × 2 MHz</span>
            <span className="metric-pill">125 kbps – 2 Mbps</span>
            <span className="metric-pill">7.5 ms – 4 s</span>
            <span className="metric-pill">Adv → GATT</span>
          </div>
        </div>
      </div>
    </section>
  );
};
