import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '../../i18n';
import type { Loc } from '../../data/types';
import { IconNext, IconPause, IconPlay, IconReset } from '../../components/Icons';

export interface AnimMeta {
  id: string;
  title: Loc;
  desc: Loc;
  icon: React.FC<{ size?: number; className?: string }>;
  count: number;
  phases: Loc[];
  notes: Loc[];
  tickMs?: number;
}

export interface Ticker {
  tick: number;
  setTick: React.Dispatch<React.SetStateAction<number>>;
  playing: boolean;
  setPlaying: React.Dispatch<React.SetStateAction<boolean>>;
  speed: number;
  setSpeed: React.Dispatch<React.SetStateAction<number>>;
  step: () => void;
  reset: () => void;
}

export function useTicker(count: number, baseMs = 1100, resetKey: string | number = ''): Ticker {
  const [tick, setTick] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    setTick(0);
    setPlaying(false);
  }, [count, resetKey]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setTick((v) => (v + 1) % count);
    }, baseMs / speed);
    return () => window.clearInterval(id);
  }, [playing, speed, count, baseMs]);

  const step = useCallback(() => {
    setPlaying(false);
    setTick((v) => (v + 1) % count);
  }, [count]);

  const reset = useCallback(() => {
    setPlaying(false);
    setTick(0);
  }, []);

  return { tick, setTick, playing, setPlaying, speed, setSpeed, step, reset };
}

export const AnimControls: React.FC<{
  ticker: Ticker;
  count: number;
  phases: Loc[];
  className?: string;
}> = ({ ticker, count, phases, className }) => {
  const { t, L } = useApp();
  return (
    <div className={`anim-controls ${className ?? ''}`}>
      <div className="anim-control-row">
        <button
          type="button"
          className={`btn sm ${ticker.playing ? 'active' : 'primary'}`}
          onClick={() => ticker.setPlaying((v) => !v)}
        >
          {ticker.playing ? <IconPause /> : <IconPlay />}
          {ticker.playing ? t('animPause') : t('animPlay')}
        </button>
        <button type="button" className="btn sm" onClick={ticker.step}>
          <IconNext /> {t('animStep')}
        </button>
        <button type="button" className="btn sm icon" onClick={ticker.reset} title={t('animReset')}>
          <IconReset />
        </button>
        <div className="seg" role="group" aria-label={t('animSpeed')}>
          {[0.5, 1, 2].map((s) => (
            <button key={s} type="button" className={ticker.speed === s ? 'on' : ''} onClick={() => ticker.setSpeed(s)}>
              {s}×
            </button>
          ))}
        </div>
        <span className="anim-tick">
          {t('animPhase')} {ticker.tick + 1} / {count}
        </span>
      </div>
      <div className="anim-phase-bar" title={t('animHint')}>
        {phases.map((p, i) => (
          <button
            key={i}
            type="button"
            className={`anim-phase-chip ${i === ticker.tick ? 'on' : ''} ${i < ticker.tick ? 'done' : ''}`}
            onClick={() => { ticker.setPlaying(false); ticker.setTick(i); }}
          >
            <span className="anim-phase-num">{String(i + 1).padStart(2, '0')}</span>
            {L(p)}
          </button>
        ))}
      </div>
    </div>
  );
};

export const AnimStage: React.FC<{
  meta: AnimMeta;
  ticker: Ticker;
  children: React.ReactNode;
  aside?: React.ReactNode;
}> = ({ meta, ticker, children, aside }) => {
  const { t, L } = useApp();
  const Icon = meta.icon;
  return (
    <div className="anim-stage card">
      <div className="anim-stage-head">
        <span className="anim-stage-icon"><Icon size={18} /></span>
        <div>
          <h3 className="anim-stage-title">{L(meta.title)}</h3>
          <p className="anim-stage-desc">{L(meta.desc)}</p>
        </div>
      </div>
      <AnimControls ticker={ticker} count={meta.count} phases={meta.phases} />
      <div className="anim-body">
        <div className="anim-visual">{children}</div>
        <aside className="anim-note">
          <div className="anim-note-kicker">{t('animPhase')} {String(ticker.tick + 1).padStart(2, '0')} · {L(meta.phases[ticker.tick])}</div>
          <p className="anim-note-text">{L(meta.notes[ticker.tick])}</p>
          {aside}
        </aside>
      </div>
    </div>
  );
};
