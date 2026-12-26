import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../i18n';
import { IconPause, IconPlay, IconReset } from './Icons';
import { SectionHead, TermLinks } from './shared';

const WIFI = [
  { ch: 1, center: 2412, low: 2402, high: 2422 },
  { ch: 6, center: 2437, low: 2427, high: 2447 },
  { ch: 11, center: 2462, low: 2452, high: 2472 },
];

const X0 = 46;
const W = 900;
const freqX = (f: number) => X0 + ((f - 2402) / 79) * W;

export const Spectrum: React.FC = () => {
  const { t } = useApp();
  const [blocked, setBlocked] = useState<Set<number>>(() => new Set([15, 16, 17, 35, 36]));
  const [wifi, setWifi] = useState(true);
  const [running, setRunning] = useState(true);
  const [hopIdx, setHopIdx] = useState(0);

  const goodClassic = useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i < 79; i++) if (!blocked.has(i)) arr.push(i);
    return arr.length >= 20 ? arr : Array.from({ length: 79 }, (_, i) => i);
  }, [blocked]);

  const goodLe = useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i < 37; i++) if (!blocked.has(Math.round(i * 2.1))) arr.push(i);
    return arr.length >= 9 ? arr : Array.from({ length: 37 }, (_, i) => i);
  }, [blocked]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setHopIdx((i) => i + 1), 320);
    return () => window.clearInterval(id);
  }, [running]);

  const classicCh = goodClassic[(hopIdx * 13) % goodClassic.length];
  const leCh = goodLe[(hopIdx * 7) % goodLe.length];
  const leFreq = 2402 + leCh * 2;
  const classicFreq = 2402 + classicCh;

  const toggle = (i: number) => {
    setBlocked((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  return (
    <section className="section" id="spectrum">
      <SectionHead id="spectrum" kicker="secSpectrum" title="spectrumTitle" desc="spectrumDesc" />
      <div className="card spectrum-wrap">
        <div className="spectrum-toolbar">
          <div className="flow-controls">
            <button type="button" className="btn sm primary" onClick={() => setRunning((r) => !r)}>
              {running ? <IconPause /> : <IconPlay />} {running ? t('spectrumStop') : t('spectrumStart')}
            </button>
            <button type="button" className={`btn sm ${wifi ? 'active' : ''}`} onClick={() => setWifi((w) => !w)}>
              {wifi ? t('spectrumWifiHint') : t('spectrumWifiNone')}
            </button>
            <button type="button" className="btn sm" onClick={() => setBlocked(new Set())}>
              <IconReset /> {t('flowReset')}
            </button>
          </div>
          <span className="card-note">{t('spectrumBadHint')}</span>
        </div>

        <div className="spectrum-canvas">
          <svg className="spectrum-svg" viewBox="0 0 980 286" role="img" aria-label={t('spectrumTitle')}>
            {/* Wi-Fi footprints */}
            {wifi && WIFI.map((w) => (
              <g key={w.ch}>
                <rect
                  x={freqX(w.low)}
                  y="24"
                  width={freqX(w.high) - freqX(w.low)}
                  height="212"
                  rx="6"
                  fill="var(--le)"
                  fillOpacity="0.09"
                  stroke="var(--le)"
                  strokeOpacity="0.32"
                  strokeDasharray="4 4"
                />
                <text x={(freqX(w.low) + freqX(w.high)) / 2} y="18" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--le)">
                  Wi-Fi {w.ch} · {w.center} MHz
                </text>
              </g>
            ))}

            {/* Frequency axis */}
            <line x1={X0} y1="252" x2={X0 + W} y2="252" stroke="var(--border-strong)" />
            {[2402, 2412, 2422, 2432, 2442, 2452, 2462, 2472, 2480].map((f) => (
              <g key={f}>
                <line x1={freqX(f)} y1="248" x2={freqX(f)} y2="256" stroke="var(--border-strong)" />
                <text x={freqX(f)} y="270" textAnchor="middle" fontSize="10" fill="var(--text-faint)" fontFamily="monospace">{f}</text>
              </g>
            ))}

            {/* LE 2 MHz channels */}
            <text x="4" y="86" fontSize="10" fontWeight="700" fill="var(--le)">LE</text>
            {Array.from({ length: 40 }, (_, k) => {
              const f = 2402 + k * 2;
              const x = freqX(f);
              // BLE advertising channels 37/38/39 map to RF 2402/2426/2480 MHz
              const advIdx = k === 0 ? 37 : k === 12 ? 38 : k === 39 ? 39 : null;
              const adv = advIdx !== null;
              const isBad = blocked.has(k * 2) || blocked.has(k * 2 - 1) || blocked.has(k * 2 + 1);
              const active = running && k === leCh && !adv;
              const bw = freqX(f + 2) - x - 2;
              return (
                <g key={'le' + k} className="channel-bar" onClick={() => toggle(k * 2)}>
                  <rect
                    x={x + 1}
                    y={adv ? 50 : 64}
                    width={bw}
                    height={adv ? 58 : 44}
                    rx="3"
                    fill={isBad ? 'var(--bad)' : adv ? 'var(--le)' : active ? 'var(--brand)' : 'var(--le)'}
                    fillOpacity={isBad ? 0.45 : active ? 0.95 : adv ? 0.65 : 0.22}
                    stroke={active || adv ? 'var(--brand)' : 'none'}
                    strokeWidth={active ? 2 : 0}
                  />
                  {adv && (
                    <text x={x + bw / 2 + 1} y="45" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--le)" fontFamily="monospace">
                      {advIdx}
                    </text>
                  )}
                </g>
              );
            })}

            {/* BR/EDR 1 MHz channels */}
            <text x="4" y="168" fontSize="10" fontWeight="700" fill="var(--classic)">BR</text>
            {Array.from({ length: 79 }, (_, k) => {
              const f = 2402 + k;
              const x = freqX(f);
              const bw = freqX(f + 1) - x - 1.2;
              const isBad = blocked.has(k);
              const active = running && k === classicCh;
              return (
                <rect
                  key={'br' + k}
                  className="channel-bar"
                  onClick={() => toggle(k)}
                  x={x + 0.6}
                  y="136"
                  width={bw}
                  height="48"
                  rx="1.5"
                  fill={isBad ? 'var(--bad)' : active ? 'var(--brand)' : 'var(--classic)'}
                  fillOpacity={isBad ? 0.45 : active ? 0.95 : 0.38}
                />
              );
            })}

            {/* Active hop markers */}
            <g>
              <line x1={freqX(classicFreq) + 0.5} y1="190" x2={freqX(classicFreq) + 0.5} y2="224" stroke="var(--brand)" strokeWidth="2" />
              <rect x={freqX(classicFreq) - 34} y="212" width="68" height="20" rx="6" fill="var(--brand)" />
              <text x={freqX(classicFreq)} y="225.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#fff" fontFamily="monospace">
                {classicFreq} MHz
              </text>
              <line x1={freqX(leFreq) + 1} y1="112" x2={freqX(leFreq) + 1} y2="132" stroke="var(--le)" strokeWidth="2" />
              <circle cx={freqX(leFreq) + 1} cy="124" r="4" fill="var(--le)" />
            </g>
          </svg>
        </div>

        <div className="spectrum-legend">
          <span className="legend-item"><i className="legend-swatch" style={{ background: 'var(--classic)', opacity: 0.6 }} />{t('spectrumLegendClassic')}</span>
          <span className="legend-item"><i className="legend-swatch" style={{ background: 'var(--le)', opacity: 0.6 }} />{t('spectrumLegendLe')}</span>
          <span className="legend-item"><i className="legend-swatch" style={{ background: 'var(--le)', opacity: 0.2, border: '1px solid var(--le)' }} />{t('spectrumLegendAdv')} (37/38/39)</span>
          <span className="legend-item"><i className="legend-swatch" style={{ background: 'var(--le)', opacity: 0.15 }} />{t('spectrumLegendWifi')}</span>
          <span className="legend-item"><i className="legend-swatch" style={{ background: 'var(--bad)', opacity: 0.55 }} />{t('spectrumLegendBlocked')}</span>
        </div>

        <div className="spectrum-status">
          <span>{t('spectrumHop')} BR/EDR: <strong>{classicFreq} MHz</strong> (ch {classicCh})</span>
          <span>{t('spectrumHop')} LE: <strong>{leFreq} MHz</strong> (ch {leCh})</span>
          <span>{t('spectrumBad')}: <strong>{blocked.size}</strong></span>
          <span>AFH 可用: <strong>{goodClassic.length}</strong> / 79</span>
          <div className="chip-row"><TermLinks ids={['ism', 'afh', 'advchannel', 'hop']} /></div>
        </div>
      </div>
    </section>
  );
};
