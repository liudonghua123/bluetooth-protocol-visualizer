import React, { useState } from 'react';
import { useApp } from '../i18n';
import { SectionHead, TermLinks } from './shared';

type Phy = '1m' | '2m' | 's2' | 's8';
const PHY_RATE: Record<Phy, number> = { '1m': 1000, '2m': 2000, s2: 500, s8: 125 };

export const ConnectionCalc: React.FC = () => {
  const { t } = useApp();
  const [interval, setInterval] = useState(30); // ms
  const [latency, setLatency] = useState(4);
  const [timeout, setTimeout] = useState(420); // ms
  const [phy, setPhy] = useState<Phy>('1m');

  const minTimeoutExact = (1 + latency) * interval * 2;
  const minTimeout = Math.min(32000, Math.ceil((minTimeoutExact + 0.001) / 10) * 10);
  const reasons: string[] = [];
  if (interval < 7.5 || interval > 4000) reasons.push('connInterval out of 7.5–4000 ms');
  if (Math.abs(interval / 1.25 - Math.round(interval / 1.25)) > 1e-6) reasons.push('connInterval must be a multiple of 1.25 ms');
  if (!Number.isInteger(latency) || latency < 0 || latency > 499) reasons.push('slaveLatency out of 0–499');
  if (timeout < 100 || timeout > 32000) reasons.push('supervisionTimeout out of 100 ms–32 s');
  if (Math.abs(timeout / 10 - Math.round(timeout / 10)) > 1e-6) reasons.push('supervisionTimeout must be a multiple of 10 ms');
  if (timeout <= minTimeoutExact) reasons.push('supervisionTimeout must exceed (1 + latency) × interval × 2');
  const valid = reasons.length === 0;

  const rateKbps = PHY_RATE[phy];
  const airtimeMs = (251 * 8) / rateKbps + 0.55;
  const pktsPerEvent = Math.max(1, Math.min(6, Math.floor((interval - 0.8) / (airtimeMs + 0.3))));
  const eventBytes = pktsPerEvent * 244;
  const goodput = Math.min(rateKbps * 0.78, (eventBytes * 8) / interval);
  const activeMs = Math.min(interval * 0.9, 0.9 + pktsPerEvent * (airtimeMs * 0.62 + 0.15));
  const duty = (activeMs / ((1 + latency) * interval)) * 100;

  const autofix = () => {
    let i = Math.round(Math.min(4000, Math.max(7.5, interval)) / 1.25) * 1.25;
    let l = Math.round(Math.min(499, Math.max(0, latency)));
    let needed = (1 + l) * i * 2;
    while (needed >= 32000 && l > 0) {
      l = Math.floor(l / 2);
      needed = (1 + l) * i * 2;
    }
    const to = Math.min(32000, Math.ceil((needed + 0.001) / 10) * 10);
    setInterval(i);
    setLatency(l);
    setTimeout(to);
  };

  return (
    <section className="section" id="calc">
      <SectionHead id="calc" kicker="secCalc" title="calcTitle" desc="calcDesc" />
      <div className="calc-layout">
        <div className="card calc-inputs">
          <div className="input-group">
            <div className="input-head">
              <label htmlFor="ci">{t('calcInterval')}</label>
              <code>{interval.toFixed(2)} ms</code>
            </div>
            <input id="ci" type="range" min="7.5" max="4000" step="1.25" value={interval} onChange={(e) => setInterval(Number(e.target.value))} />
          </div>
          <div className="input-group">
            <div className="input-head">
              <label htmlFor="cl">{t('calcLatency')}</label>
              <code>{latency}</code>
            </div>
            <input id="cl" type="range" min="0" max="499" step="1" value={latency} onChange={(e) => setLatency(Number(e.target.value))} />
          </div>
          <div className="input-group">
            <div className="input-head">
              <label htmlFor="ct">{t('calcTimeout')}</label>
              <input id="ct" type="number" min="100" max="32000" step="10" value={timeout} onChange={(e) => setTimeout(Number(e.target.value))} style={{ width: 96 }} />
            </div>
            <input type="range" min="100" max="32000" step="10" value={timeout} onChange={(e) => setTimeout(Number(e.target.value))} />
          </div>
          <div className="input-group">
            <div className="input-head"><label htmlFor="cp">{t('calcPhy')}</label></div>
            <select id="cp" value={phy} onChange={(e) => setPhy(e.target.value as Phy)}>
              <option value="1m">LE 1M · 1 Mbps</option>
              <option value="2m">LE 2M · 2 Mbps</option>
              <option value="s2">LE Coded S=2 · 500 kbps</option>
              <option value="s8">LE Coded S=8 · 125 kbps</option>
            </select>
          </div>
          <button type="button" className="btn sm primary" style={{ justifySelf: 'start' }} onClick={autofix}>
            {t('calcAutofix')}
          </button>
        </div>

        <div className="card calc-results">
          <div className={`calc-status ${valid ? 'badge ok' : 'badge bad'}`} style={{ fontSize: 12.5, alignSelf: 'flex-start', padding: '5px 12px' }}>
            {valid ? t('calcValid') : t('calcInvalid')}
          </div>
          {!valid && reasons.length > 0 && (
            <ul className="rule-list" style={{ color: 'var(--bad)' }}>
              {reasons.map((r, i) => <li key={i}>{r}</li>)}
            </ul>
          )}
          <div className="calc-metric"><span>{t('calcMinTimeout')}</span><strong>{minTimeout} ms</strong></div>
          <div className="calc-metric"><span>Effective slave listen period</span><strong>{((1 + latency) * interval).toFixed(1)} ms</strong></div>
          <div className="calc-metric"><span>{t('calcSlaveDuty')}</span><strong>~{duty.toFixed(2)} %</strong></div>
          <div className="calc-metric"><span>{t('calcPerEvent')}</span><strong>{eventBytes} B ({pktsPerEvent} pkts)</strong></div>
          <div className="calc-metric"><span>{t('calcThroughput')}</span><strong>~{goodput.toFixed(0)} kbps</strong></div>
          <div className="sub-label" style={{ marginTop: 6 }}>{t('calcRuleTitle')}</div>
          <ul className="rule-list">
            <li>{t('calcRule1')}</li>
            <li>{t('calcRule2')}</li>
            <li>{t('calcRule3')}</li>
            <li>{t('calcRule4')}</li>
          </ul>
          <div className="chip-row" style={{ marginTop: 8 }}><TermLinks ids={['conninterval', 'slavelatency', 'supervisiontimeout', 'dutycycle', 'throughput']} /></div>
        </div>
      </div>
    </section>
  );
};
