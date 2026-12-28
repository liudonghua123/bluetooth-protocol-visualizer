import React from 'react';
import { useApp } from '../../i18n';
import type { Loc } from '../../data/types';
import { IconFlow, IconSpectrum, IconStack } from '../../components/Icons';
import type { AnimMeta } from './common';

// ── 1. BLE link-layer state machine ───────────────────────────────────
const SM_NODES: {
  id: string; x: number; y: number; name: Loc; sub: Loc;
}[] = [
  { id: 'standby', x: 52, y: 148, name: { zh: '待机 Standby', en: 'Standby' }, sub: { zh: '无射频活动', en: 'no radio activity' } },
  { id: 'advertising', x: 236, y: 52, name: { zh: '广播 Advertising', en: 'Advertising' }, sub: { zh: '发送 ADV_IND', en: 'sending ADV_IND' } },
  { id: 'scanning', x: 236, y: 248, name: { zh: '扫描 Scanning', en: 'Scanning' }, sub: { zh: '监听广播信道', en: 'listening on adv channels' } },
  { id: 'initiating', x: 446, y: 52, name: { zh: '发起 Initiating', en: 'Initiating' }, sub: { zh: '等待 CONNECT_REQ', en: 'awaiting CONNECT_REQ' } },
  { id: 'connection', x: 486, y: 248, name: { zh: '连接 Connection', en: 'Connection' }, sub: { zh: '周期性连接事件', en: 'periodic connection events' } },
];

const SM_EDGES: { from: string; to: string }[] = [
  { from: 'standby', to: 'advertising' },
  { from: 'standby', to: 'scanning' },
  { from: 'scanning', to: 'initiating' },
  { from: 'advertising', to: 'connection' },
  { from: 'initiating', to: 'connection' },
  { from: 'connection', to: 'standby' },
  { from: 'scanning', to: 'standby' },
];

const SM_FRAMES: { state: string; edge: number; pdu: string; trigger: Loc }[] = [
  { state: 'standby', edge: -1, pdu: '—', trigger: { zh: '上电 / 无链路', en: 'Power on, no link' } },
  { state: 'advertising', edge: 0, pdu: 'ADV_IND', trigger: { zh: 'LE Set Advertising Enable', en: 'LE Set Advertising Enable' } },
  { state: 'scanning', edge: 1, pdu: 'ADV_IND → SCAN_REQ', trigger: { zh: 'LE Set Scan Enable', en: 'LE Set Scan Enable' } },
  { state: 'initiating', edge: 2, pdu: 'CONNECT_REQ / AUX_CONNECT_REQ', trigger: { zh: 'LE Create Connection', en: 'LE Create Connection' } },
  { state: 'connection', edge: 4, pdu: 'CONNECT_IND → LL Data', trigger: { zh: '收到连接请求，进入连接态', en: 'Connection request accepted' } },
  { state: 'connection', edge: -1, pdu: 'LL Data / Empty PDU', trigger: { zh: '每个 connInterval 唤醒', en: 'Wake every connInterval' } },
  { state: 'connection', edge: -1, pdu: 'LL_ENC_REQ · SMP Pairing', trigger: { zh: 'SMP 配对与链路加密', en: 'SMP pairing, link encryption' } },
  { state: 'standby', edge: 5, pdu: 'LL_TERMINATE_IND', trigger: { zh: '超时 / HCI Disconnect', en: 'Timeout / HCI Disconnect' } },
];

export const stateMachineMeta: AnimMeta = {
  id: 'state',
  title: { zh: '链路层状态机迁移', en: 'Link Layer State Machine' },
  desc: { zh: 'BLE 链路层只有五个状态。看一次完整的广播 → 扫描 → 发起 → 连接 → 断开迁移，以及每一步的触发原语与 PDU。', en: 'The BLE Link Layer has only five states. Follow advertising → scanning → initiating → connection → disconnect and the primitive/PDU behind each transition.' },
  icon: IconFlow,
  count: SM_FRAMES.length,
  phases: [
    { zh: '待机', en: 'Standby' }, { zh: '广播', en: 'Advertising' }, { zh: '扫描', en: 'Scanning' },
    { zh: '发起', en: 'Initiating' }, { zh: '建链', en: 'Connected' }, { zh: '连接事件', en: 'Conn event' },
    { zh: '加密', en: 'Encryption' }, { zh: '断开', en: 'Disconnect' },
  ],
  notes: [
    { zh: 'Standby 是默认状态：不发送也不接收，射频可完全关闭。所有其他状态都由 HCI 命令或空口事件触发。', en: 'Standby is the default: no TX, no RX, radio can be fully powered down. Every other state is entered via an HCI command or an over-the-air event.' },
    { zh: '主机下发 LE Set Advertising Enable 后进入广播态，在 37/38/39 三个信道按 advInterval 重复发送 ADV_IND。', en: 'LE Set Advertising Enable moves the controller into Advertising, repeating ADV_IND on channels 37/38/39 every advInterval.' },
    { zh: '扫描态监听广播信道；收到可扫描广播后可发 SCAN_REQ，外设回 SCAN_RSP 补充数据。扫描与广播不能在同一控制器同时执行。', en: 'Scanning listens on advertising channels; SCAN_REQ / SCAN_RSP fetch extra data. Scanning and advertising cannot run simultaneously on one controller.' },
    { zh: 'LE Create Connection 进入发起态：一旦在广播信道捕获目标设备的 ADV_IND，立即回 CONNECT_REQ（含信道图、connInterval、CRC init）。', en: 'LE Create Connection enters Initiating. Capturing the peer ADV_IND triggers CONNECT_REQ carrying the channel map, connInterval, and CRC init.' },
    { zh: 'CONNECT_REQ 之后双方切换到数据信道，进入连接态并定义 Central / Peripheral 角色；首个连接事件在 anchor point 之后开始。', en: 'After CONNECT_REQ both sides switch to data channels, entering Connection with Central/Peripheral roles; the first event starts at the anchor point.' },
    { zh: '连接态由周期性连接事件组成：Central 先发，Peripheral 在 IFS(150 µs) 后回，空包用于保活，数据包携带 L2CAP 分片。', en: 'Connection consists of periodic events: Central transmits first, Peripheral replies after 150 µs IFS; empty PDUs keep the link alive, data PDUs carry L2CAP fragments.' },
    { zh: '配对由 SMP 在 L2CAP 固定信道 0x0006 完成，随后 LL 用 LL_ENC_REQ/RSP 启动 AES-CCM 加密，之后所有 PDU 带 MIC。', en: 'SMP pairs over L2CAP CID 0x0006; LL_ENC_REQ/RSP then starts AES-CCM so every PDU carries a MIC.' },
    { zh: 'LL_TERMINATE_IND 带错误码（0x08 超时、0x13 远端用户终止、0x3B 不可接受的连接参数），链路回到 Standby。', en: 'LL_TERMINATE_IND carries a reason code (0x08 timeout, 0x13 remote user, 0x3B unacceptable params) and returns the link to Standby.' },
  ],
};

const nodeCenter = (id: string) => {
  const n = SM_NODES.find((x) => x.id === id)!;
  return { x: n.x + 88, y: n.y + 28 };
};

export const StateMachineVisual: React.FC<{ tick: number }> = ({ tick }) => {
  const { L, t } = useApp();
  const frame = SM_FRAMES[tick];
  const edge = frame.edge >= 0 ? SM_EDGES[frame.edge] : null;
  const a = edge ? nodeCenter(edge.from) : null;
  const b = edge ? nodeCenter(edge.to) : null;
  return (
    <>
      <svg className="anim-svg" viewBox="0 0 720 330" role="img" aria-label={L(stateMachineMeta.title)}>
        {SM_EDGES.map((e, i) => {
          const p = nodeCenter(e.from);
          const q = nodeCenter(e.to);
          const on = i === frame.edge;
          return (
            <line key={i} x1={p.x} y1={p.y} x2={q.x} y2={q.y}
              stroke={on ? 'var(--brand)' : 'var(--border-strong)'}
              strokeWidth={on ? 2.4 : 1.3}
              strokeDasharray={on ? 'none' : '5 6'} opacity={on ? 1 : 0.7} />
          );
        })}
        {a && b && (
          <circle r="5.5" fill="var(--brand)">
            <animateMotion dur="1.05s" repeatCount="indefinite" path={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} />
          </circle>
        )}
        {SM_NODES.map((n) => {
          const on = n.id === frame.state;
          return (
            <g key={n.id}>
              {on && <rect x={n.x - 7} y={n.y - 7} width="190" height="70" rx="18" fill="var(--brand)" opacity="0.13" />}
              <rect x={n.x} y={n.y} width="176" height="56" rx="14"
                fill="var(--bg-solid)" stroke={on ? 'var(--brand)' : 'var(--border)'} strokeWidth={on ? 2.2 : 1.2} />
              <text x={n.x + 14} y={n.y + 23} className="t-strong" fontSize="12.5" fontWeight="750">{L(n.name)}</text>
              <text x={n.x + 14} y={n.y + 41} className="t-muted" fontSize="10.5">{L(n.sub)}</text>
              {on && <circle cx={n.x + 162} cy={n.y + 15} r="4" fill="var(--brand)" />}
            </g>
          );
        })}
        <text x="52" y="318" className="t-mono" fontSize="10.5">PDU: {frame.pdu}</text>
      </svg>
      <div className="anim-inline-meta">
        <span>{t('animStateLabel')}: <b>{L(SM_NODES.find((n) => n.id === frame.state)!.name)}</b></span>
        <span>{t('animEventLabel')}: <b>{L(frame.trigger)}</b></span>
      </div>
    </>
  );
};

// ── 2. Connection event timeline ──────────────────────────────────────
const EVENTS = 12;
const CONN_INTERVAL = 30; // ms
const SLAVE_LATENCY = 3;

export const connectionMeta: AnimMeta = {
  id: 'events',
  title: { zh: '连接事件与从机延迟', en: 'Connection Events & Slave Latency' },
  desc: { zh: '连接不是持续占用射频，而是每隔 connInterval 唤醒一次的短事件。slaveLatency 允许 Peripheral 跳过若干个事件继续睡眠。', en: 'A connection is not continuous radio occupancy but short events every connInterval. slaveLatency lets the Peripheral skip events and keep sleeping.' },
  icon: IconStack,
  count: EVENTS,
  phases: Array.from({ length: EVENTS }, (_, i) => ({ zh: `事件 ${i + 1}`, en: `Event ${i + 1}` })),
  notes: Array.from({ length: EVENTS }, (_, i) => {
    const awake = i % (SLAVE_LATENCY + 1) === 0;
    const time = i * CONN_INTERVAL;
    return awake
      ? { zh: `t = ${time} ms：第 ${i + 1} 个连接事件。Central 在 anchor point 发送一个 LL Data PDU，Peripheral 于 150 µs 帧间隔后回应；连接事件可持续到 connInterval 结束或双方都无数据。`, en: `t = ${time} ms: event ${i + 1}. Central sends an LL Data PDU at the anchor point; Peripheral replies after the 150 µs IFS. The event may run until the next anchor or until both sides have no data.` }
      : { zh: `t = ${time} ms：slaveLatency = ${SLAVE_LATENCY}，Peripheral 跳过第 ${i + 1} 个事件继续睡眠，只有 Central 短暂唤醒（也可不发包）。累计已跳过 ${Math.floor(i / (SLAVE_LATENCY + 1)) * SLAVE_LATENCY + (i % (SLAVE_LATENCY + 1))} 个事件，功耗显著下降但延迟上升。`, en: `t = ${time} ms: with slaveLatency = ${SLAVE_LATENCY}, the Peripheral skips event ${i + 1} and stays asleep — only Central wakes briefly. Power drops at the cost of latency.` };
  }),
};

export const ConnectionVisual: React.FC<{ tick: number }> = ({ tick }) => {
  const { t } = useApp();
  const x0 = 52;
  const dx = 52;
  const awake = (i: number) => i % (SLAVE_LATENCY + 1) === 0;
  const wakeCount = Array.from({ length: tick + 1 }, (_, i) => i).filter(awake).length;
  return (
    <>
      <svg className="anim-svg" viewBox="0 0 720 320" role="img" aria-label="Connection event timeline">
        <text x="52" y="76" className="t-strong" fontSize="11.5" fontWeight="700">Central (Master)</text>
        <text x="52" y="268" className="t-strong" fontSize="11.5" fontWeight="700">Peripheral (Slave)</text>
        <line x1="52" y1="92" x2="690" y2="92" stroke="var(--border)" strokeWidth="1.2" />
        <line x1="52" y1="246" x2="690" y2="246" stroke="var(--border)" strokeWidth="1.2" />
        {Array.from({ length: EVENTS }, (_, i) => {
          const x = x0 + i * dx + 20;
          const on = i === tick;
          const wake = awake(i);
          const past = i <= tick;
          return (
            <g key={i} opacity={past ? 1 : 0.34}>
              <line x1={x} y1="110" x2={x} y2="228"
                stroke={wake ? 'var(--brand)' : 'var(--border-strong)'}
                strokeWidth={wake ? 2.6 : 1.3} strokeDasharray={wake ? 'none' : '4 5'} />
              {wake ? (
                <>
                  <rect x={x - 15} y="82" width="30" height="18" rx="5" fill={on ? 'var(--brand)' : 'var(--brand-soft)'} />
                  <rect x={x - 15} y="238" width="30" height="18" rx="5" fill={on ? 'var(--le)' : 'var(--le-soft)'} />
                  <text x={x} y="95" className={on ? 't-invert' : 't-mono'} fontSize="9" textAnchor="middle">M→S</text>
                  <text x={x} y="251" className={on ? 't-invert' : 't-mono'} fontSize="9" textAnchor="middle">S→M</text>
                </>
              ) : (
                <>
                  <rect x={x - 17} y="238" width="34" height="18" rx="5" fill="var(--bg-subtle)" stroke="var(--border)" />
                  <text x={x} y="251" className="t-muted" fontSize="9" textAnchor="middle">sleep</text>
                </>
              )}
              <text x={x} y="290" className="t-muted" fontSize="9.5" textAnchor="middle">{i * CONN_INTERVAL}ms</text>
              {on && <rect x={x - 24} y="70" width="48" height="200" rx="8" fill="var(--brand)" opacity="0.09" />}
            </g>
          );
        })}
        <line x1={x0 + tick * dx + 20} y1="64" x2={x0 + tick * dx + 20} y2="278"
          stroke="var(--brand)" strokeWidth="1.6" strokeDasharray="3 4" opacity="0.75" />
        <text x="52" y="312" className="t-mono" fontSize="10.5">
          connInterval = {CONN_INTERVAL} ms · slaveLatency = {SLAVE_LATENCY} · wake {wakeCount}/{tick + 1}
        </text>
      </svg>
      <div className="anim-inline-meta">
        <span>{t('animTick')} <b>{tick + 1} / {EVENTS}</b></span>
        <span>Wake ratio <b>{Math.round((wakeCount / (tick + 1)) * 100)}%</b></span>
        <span>Supervision deadline <b>{Math.ceil((CONN_INTERVAL * (SLAVE_LATENCY + 1) * 2) / 10) * 10} ms min</b></span>
      </div>
    </>
  );
};

// ── 3. Advertising & scanning windows ─────────────────────────────────
const ADV_CHANNELS = [
  { ch: 37, mhz: 2402 },
  { ch: 38, mhz: 2426 },
  { ch: 39, mhz: 2480 },
];
const ADV_TICKS = 12;
const ADV_EVENTS = [0, 3, 6, 9];
const SCAN_WINDOWS = [{ from: 0, to: 3 }, { from: 6, to: 9 }];

export const advertisingMeta: AnimMeta = {
  id: 'adv',
  title: { zh: '广播事件与扫描窗口', en: 'Advertising Events & Scan Windows' },
  desc: { zh: '一次广播事件会在 37/38/39 三个信道上重复发送同一个 ADV_IND；扫描器只在 scanWindow 内打开接收机，两者重叠才会发生交互。', en: 'One advertising event repeats the same ADV_IND on channels 37/38/39; a scanner only opens its receiver during scanWindow, so interaction requires overlap.' },
  icon: IconSpectrum,
  count: ADV_TICKS,
  phases: Array.from({ length: ADV_TICKS }, (_, i) => ({ zh: `t${i}`, en: `t${i}` })),
  notes: Array.from({ length: ADV_TICKS }, (_, i) => {
    const ev = ADV_EVENTS.filter((e) => e <= i).pop();
    const inWindow = SCAN_WINDOWS.some((w) => i >= w.from && i < w.to);
    const ch = ev === undefined ? null : ADV_CHANNELS[(i - ev) % 3];
    if (i === 0) return { zh: '广播事件开始：advInterval 到点，链路层在 37 信道发出 ADV_IND，随后 38、39 各重复一次（间隔 ≤ 10 ms）。', en: 'An advertising event starts: at advInterval expiry the LL sends ADV_IND on ch 37, then repeats on 38 and 39 (≤ 10 ms apart).' };
    if (ch && inWindow) return { zh: `当前在 ${ch.ch} 信道 (${ch.mhz} MHz) 发送，且落在扫描窗口内 —— 扫描器可以收到并回 SCAN_REQ，外设以 SCAN_RSP 补充数据。`, en: `Transmitting on ch ${ch.ch} (${ch.mhz} MHz) inside a scan window — the scanner can receive it and send SCAN_REQ, answered by SCAN_RSP.` };
    if (ch) return { zh: `当前在 ${ch.ch} 信道 (${ch.mhz} MHz) 发送 ADV_IND，但扫描器窗口关闭，本次广播无人接收 —— 这就是广播发现需要概率性重复的原因。`, en: `ADV_IND on ch ${ch.ch} (${ch.mhz} MHz), but the scan window is closed and nobody hears it — why discovery is probabilistic and repeated.` };
    return { zh: '广播事件之间的空闲：advDelay (0–10 ms) 伪随机抖动叠加在 advInterval 上，避免多个广播设备长期同步碰撞。', en: 'Idle between events: a pseudo-random advDelay (0–10 ms) is added to advInterval so collocated advertisers do not stay synchronized.' };
  }),
};

export const AdvertisingVisual: React.FC<{ tick: number }> = ({ tick }) => {
  const x0 = 68;
  const dx = 50;
  const rows = [100, 172, 244];
  return (
    <>
      <svg className="anim-svg" viewBox="0 0 720 320" role="img" aria-label="Advertising channels and scan windows">
        {SCAN_WINDOWS.map((w, i) => (
          <rect key={i} x={x0 + w.from * dx} y="66" width={(w.to - w.from) * dx - 8} height="228"
            rx="10" fill="var(--le)" opacity="0.08" stroke="var(--le)" strokeDasharray="4 5" strokeOpacity="0.5" />
        ))}
        {SCAN_WINDOWS.map((w, i) => (
          <text key={`l${i}`} x={x0 + w.from * dx + 8} y="60" className="t-mono" fontSize="9.5" fill="var(--le)">scanWindow</text>
        ))}
        {ADV_CHANNELS.map((c, r) => (
          <g key={c.ch}>
            <line x1="52" y1={rows[r]} x2="690" y2={rows[r]} stroke="var(--border)" strokeWidth="1.2" />
            <text x="52" y={rows[r] - 12} className="t-strong" fontSize="11" fontWeight="700">CH {c.ch}</text>
            <text x="112" y={rows[r] - 12} className="t-mono" fontSize="9.5">{c.mhz} MHz</text>
          </g>
        ))}
        {ADV_EVENTS.flatMap((ev) => ADV_CHANNELS.map((_c, r) => {
          const i = ev + r;
          if (i >= ADV_TICKS) return null;
          const x = x0 + i * dx + 18;
          const on = i === tick;
          const past = i <= tick;
          const win = SCAN_WINDOWS.some((w) => i >= w.from && i < w.to);
          return (
            <g key={`${ev}-${r}`} opacity={past ? 1 : 0.25}>
              {win && <circle cx={x} cy={rows[r]} r={on ? 15 : 12} fill="var(--le)" opacity={on ? 0.22 : 0.1} />}
              <circle cx={x} cy={rows[r]} r={on ? 8 : 5.5}
                fill={win ? 'var(--le)' : 'var(--brand)'} stroke="var(--bg-solid)" strokeWidth="1.5" />
              <text x={x} y={rows[r] - 15} className={on ? 't-strong' : 't-muted'} fontSize="9" textAnchor="middle">ADV_IND</text>
              {win && <text x={x} y={rows[r] + 22} className="t-mono" fontSize="9" textAnchor="middle">SCAN_REQ</text>}
            </g>
          );
        }))}
        <line x1={x0 + tick * dx + 18} y1="50" x2={x0 + tick * dx + 18} y2="292"
          stroke="var(--brand)" strokeWidth="1.6" strokeDasharray="3 4" opacity="0.8" />
        <text x="52" y="312" className="t-mono" fontSize="10.5">advInterval = 100 ms + advDelay(0–10 ms) · scanInterval = 6 units · scanWindow = 3 units</text>
      </svg>
      <div className="anim-inline-meta">
        <span>37 / 38 / 39 <b>2402 / 2426 / 2480 MHz</b></span>
        <span>ADV_IND <b>ADV Address + AD Data (≤ 31 B legacy)</b></span>
      </div>
    </>
  );
};
