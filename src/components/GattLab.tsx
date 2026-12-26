import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../i18n';
import { ATTRIBUTE_ROWS, GATT_SERVICES } from '../data/gatt';
import type { AttributeRow } from '../data/gatt';
import { IconBolt, IconPlay, IconReset } from './Icons';
import { SectionHead, TermLinks } from './shared';

interface LogEntry {
  dir: 'out' | 'in' | 'sys';
  text: string;
}

const findChar = (id: string) =>
  GATT_SERVICES.flatMap((s) => s.characteristics).find((c) => c.id === id);
const findCccd = (charId: string) =>
  ATTRIBUTE_ROWS.find((r) => r.kind === 'descriptor' && r.charId === charId);

export const GattLab: React.FC = () => {
  const { t, L } = useApp();
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(GATT_SERVICES.flatMap((s) => s.characteristics).map((c) => [c.id, c.initialValue])),
  );
  const [subscribed, setSubscribed] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<string>('hr-meas');
  const [autoNotify, setAutoNotify] = useState(true);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [logs]);

  const append = (dir: LogEntry['dir'], text: string) =>
    setLogs((prev) => [...prev.slice(-70), { dir, text }]);

  const discover = () => {
    append('out', 'ATT_READ_BY_GROUP_TYPE_REQ (0x10) Handle 0x0001–0xFFFF, UUID 0x2800');
    GATT_SERVICES.forEach((s, i) =>
      append('in', `  (${i + 1}/3) ${s.handleRange}  UUID ${s.uuid}  ${L(s.name)}`),
    );
    append('out', 'ATT_READ_BY_TYPE_REQ (0x08) UUID 0x2803  [per service]');
    GATT_SERVICES.flatMap((s) => s.characteristics).forEach((c) =>
      append('in', `  Char ${c.handle}  UUID ${c.uuid}  ${c.permissions.join('/').toUpperCase()}  ${L(c.name)}`),
    );
    append('sys', 'Discovery complete: 3 services, 4 characteristics, 2 CCCD descriptors.');
  };

  const readChar = (id: string) => {
    const c = findChar(id);
    if (!c) return;
    setSelected(id);
    if (!c.permissions.includes('read')) {
      append('out', `ATT_READ_REQ (0x0A) Handle ${c.handle}`);
      append('in', `ATT_ERROR_RSP (0x01) Reason 0x03 = Attribute Not Readable [${c.uuid}]`);
      return;
    }
    append('out', `ATT_READ_REQ (0x0A) Handle ${c.handle} (${c.uuid})`);
    append('in', `ATT_READ_RSP (0x0B) Value = ${values[id]}`);
  };

  const writeChar = (id: string) => {
    const c = findChar(id);
    if (!c) return;
    setSelected(id);
    if (!c.permissions.includes('write')) {
      append('out', `ATT_WRITE_REQ (0x12) Handle ${c.handle}, Value = 01`);
      append('in', `ATT_ERROR_RSP (0x01) Reason 0x03 = Attribute Not Writable [${c.uuid}]`);
      return;
    }
    const nextVal = values[id] === '01' ? '00' : '01';
    setValues((prev) => ({ ...prev, [id]: nextVal }));
    append('out', `ATT_WRITE_REQ (0x12) Handle ${c.handle} Value = ${nextVal}`);
    append('in', 'ATT_WRITE_RSP (0x13)  [LED ' + (nextVal === '01' ? 'ON' : 'OFF') + ']');
  };

  const setNotify = (charId: string, on: boolean) => {
    const cccd = findCccd(charId);
    const c = findChar(charId);
    if (!cccd || !c) return;
    const val = on ? '01 00' : '00 00';
    setSubscribed((prev) => ({ ...prev, [charId]: on }));
    setSelected(charId);
    append('out', `ATT_WRITE_REQ (0x12) CCCD ${cccd.handle} ← ${val}  [${L(c.name)}]`);
    append('in', 'ATT_WRITE_RSP (0x13)  Notification ' + (on ? 'ENABLED' : 'DISABLED'));
  };

  const onRowClick = (row: AttributeRow) => {
    if (row.kind === 'service' || row.kind === 'decl') {
      append('sys', `Attribute 0x${row.handle}: ${L(row.typeName)} (${row.type}) = ${row.value}`);
      return;
    }
    if (row.kind === 'descriptor' && row.charId) {
      setNotify(row.charId, !subscribed[row.charId]);
      return;
    }
    if (row.charId) {
      const c = findChar(row.charId);
      if (c?.permissions.includes('write') && !c.permissions.includes('read')) writeChar(row.charId);
      else readChar(row.charId);
    }
  };

  useEffect(() => {
    if (!autoNotify) return;
    const id = window.setInterval(() => {
      const bpm = 68 + Math.floor(Math.random() * 24);
      const hrHex = `00 ${bpm.toString(16).padStart(2, '0').toUpperCase()} 00`;
      const battery = Math.max(12, parseInt(values.battery, 16) - (Math.random() > 0.7 ? 1 : 0));
      const batHex = battery.toString(16).padStart(2, '0').toUpperCase();
      setValues((prev) => ({ ...prev, 'hr-meas': hrHex, battery: batHex }));
      if (subscribed['hr-meas']) append('in', `ATT_HANDLE_VALUE_NTF (0x1B) 0x0003 → ${hrHex}  [${bpm} BPM]`);
      if (subscribed.battery) append('in', `ATT_HANDLE_VALUE_NTF (0x1B) 0x0009 → ${batHex}  [${battery}%]`);
    }, 2600);
    return () => window.clearInterval(id);
  }, [autoNotify, subscribed, values.battery]);

  const selectedChar = findChar(selected);
  const ledOn = values['led-state'] === '01';

  return (
    <section className="section" id="gatt">
      <SectionHead id="gatt" kicker="secGatt" title="gattTitle" desc="gattDesc" />
      <div className="gatt-layout">
        <div className="card card-pad">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <strong style={{ fontSize: 13 }}>{t('gattServices')}</strong>
            <span className="badge le">ATT MTU 23</span>
          </div>
          {GATT_SERVICES.map((s) => (
            <div className="gatt-service" key={s.id}>
              <div className="gatt-service-head">
                <span>{L(s.name)} <code style={{ color: 'var(--le)', fontSize: 11 }}>{s.uuid}</code></span>
                <span style={{ fontSize: 10.5, color: 'var(--text-faint)', fontFamily: 'var(--font-mono)' }}>{s.handleRange}</span>
              </div>
              <div className="gatt-rows">
                {ATTRIBUTE_ROWS.filter((r) => r.serviceId === s.id).map((row) => {
                  const isSub = row.charId ? !!subscribed[row.charId] : false;
                  const liveValue = row.charId && row.kind === 'value' ? values[row.charId] : row.value;
                  const displayVal = row.kind === 'descriptor' ? (isSub ? '01 00' : '00 00') : liveValue;
                  return (
                    <div
                      className={`attr-row ${row.charId === selected ? 'active' : ''}`}
                      key={row.handle}
                      onClick={() => onRowClick(row)}
                      title={row.kind === 'value' ? (row.permissions.includes('write') ? t('gattWrite') : t('gattRead')) : t('gattSubscribe')}
                    >
                      <span className="attr-handle">{row.handle}</span>
                      <span>
                        <span className="attr-name" style={{ display: 'block' }}>{L(row.typeName)}</span>
                        <span className="attr-sub" style={{ display: 'block' }}>
                          {row.type} · {row.permissions.join(' / ').toUpperCase()}
                        </span>
                      </span>
                      <span className="attr-value">{displayVal}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="chip-row" style={{ marginTop: 12 }}><TermLinks ids={['gatt', 'att', 'handle', 'cccd', 'notify']} /></div>
        </div>

        <div className="card card-pad">
          <strong style={{ fontSize: 13 }}>{t('gattConsole')}</strong>
          <div className="gatt-actions" style={{ marginTop: 12 }}>
            <button type="button" className="btn sm primary" onClick={discover}><IconBolt /> {t('gattDiscover')}</button>
            <button type="button" className="btn sm" onClick={() => selectedChar && readChar(selectedChar.id)}>{t('gattRead')}</button>
            <button type="button" className="btn sm" onClick={() => selectedChar && writeChar(selectedChar.id)}>{t('gattWrite')}</button>
            <button type="button" className="btn sm" onClick={() => selectedChar && setNotify(selectedChar.id, !subscribed[selectedChar.id])}>
              {selectedChar && subscribed[selectedChar.id] ? t('gattUnsubscribe') : t('gattSubscribe')}
            </button>
            <button type="button" className="btn sm" onClick={() => setLogs([])}><IconReset /></button>
          </div>

          <div className="meta-grid" style={{ marginBottom: 12 }}>
            <div className="meta-item">
              <div className="meta-k">Selected Characteristic</div>
              <div className="meta-v">{selectedChar ? `${selectedChar.uuid} · ${L(selectedChar.name)}` : '—'}</div>
            </div>
            <div className="meta-item">
              <div className="meta-k">{t('gattPermission')}</div>
              <div className="meta-v">{selectedChar ? selectedChar.permissions.join(' / ').toUpperCase() : '—'}</div>
            </div>
            <div className="meta-item">
              <div className="meta-k">{t('gattValue')}</div>
              <div className="meta-v">{selectedChar ? values[selectedChar.id] : '—'}</div>
            </div>
            <div className="meta-item">
              <div className="meta-k">LED {t('gattValue')}</div>
              <div className="meta-v" style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <i className={`led-indicator ${ledOn ? 'on' : ''}`} /> {values['led-state']}
              </div>
            </div>
          </div>

          <div className="gatt-log" ref={logRef}>
            {logs.length === 0 && <div style={{ color: 'var(--text-faint)' }}>{t('gattLogEmpty')}</div>}
            {logs.map((entry, i) => (
              <div className="log-line" key={i}>
                <i className={`log-dir ${entry.dir}`}>{entry.dir === 'out' ? '>' : entry.dir === 'in' ? '<' : '#'}</i>
                <span className="log-body">{entry.text}</span>
              </div>
            ))}
          </div>

          <label className="toggle-row">
            <input type="checkbox" checked={autoNotify} onChange={(e) => setAutoNotify(e.target.checked)} />
            <IconPlay size={13} /> {t('gattAutoNotify')}
          </label>
          <p className="card-note" style={{ marginTop: 8, fontSize: 11.5 }}>{t('gattHint')}</p>
        </div>
      </div>
    </section>
  );
};
