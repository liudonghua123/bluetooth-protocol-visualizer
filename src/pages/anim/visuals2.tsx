import React from 'react';
import { useApp } from '../../i18n';
import type { Loc } from '../../data/types';
import { IconPacket, IconShield, IconWave } from '../../components/Icons';
import type { AnimMeta } from './common';

// ── 4. Encapsulation / decapsulation ───────────────────────────────────
const ENCAP_LAYERS: { name: Loc; header: Loc; color: string; bytes: string }[] = [
  { name: { zh: '应用 / GATT', en: 'App / GATT' }, header: { zh: '属性值 Payload', en: 'Attribute value' }, color: 'var(--brand)', bytes: '2 B' },
  { name: { zh: 'ATT', en: 'ATT' }, header: { zh: 'Opcode + Handle', en: 'Opcode + Handle' }, color: 'var(--le)', bytes: '3 B' },
  { name: { zh: 'L2CAP', en: 'L2CAP' }, header: { zh: 'Length + CID', en: 'Length + CID' }, color: 'var(--classic)', bytes: '4 B' },
  { name: { zh: 'Link Layer', en: 'Link Layer' }, header: { zh: 'LLID/SN/NESN + MIC', en: 'LLID/SN/NESN + MIC' }, color: 'var(--ok)', bytes: '2+4 B' },
  { name: { zh: 'PHY', en: 'PHY' }, header: { zh: 'Preamble + AA + CRC', en: 'Preamble + AA + CRC' }, color: 'var(--text-faint)', bytes: '8 B' },
];
const ENCAP_COUNT = 12;

export const encapsulationMeta: AnimMeta = {
  id: 'encap',
  title: { zh: '数据封装与解封装', en: 'Encapsulation & Decapsulation' },
  desc: { zh: '一条心率数据从 GATT 属性变成空口比特流：逐层加头、空中传输、对端逐层剥头。看每一层究竟往包里塞了什么。', en: 'A heart-rate value turns into an over-the-air bit stream: headers added layer by layer, transmission, then stripped at the peer. See what each layer contributes.' },
  icon: IconPacket,
  count: ENCAP_COUNT,
  phases: [
    { zh: '应用数据', en: 'App data' }, { zh: '+ ATT', en: '+ ATT' }, { zh: '+ L2CAP', en: '+ L2CAP' },
    { zh: '+ LL', en: '+ LL' }, { zh: '+ PHY', en: '+ PHY' }, { zh: '空中传输', en: 'On air' },
    { zh: '− PHY', en: '− PHY' }, { zh: '− LL', en: '− LL' }, { zh: '− L2CAP', en: '− L2CAP' },
    { zh: '− ATT', en: '− ATT' }, { zh: '交付 GATT', en: 'Deliver' }, { zh: '完成', en: 'Done' },
  ],
  notes: [
    { zh: '起点：应用 / GATT 只关心「心率 = 0x2D」这样的属性值，完全不知道射频、信道和时序。', en: 'Start: App/GATT only cares about the attribute value (heart rate = 0x2D), with no knowledge of radio, channels, or timing.' },
    { zh: 'ATT 层加上 1 B Opcode（如 0x1B Handle Value Notification）和 2 B Attribute Handle，构成 ATT PDU。', en: 'ATT prepends a 1 B opcode (e.g. 0x1B Handle Value Notification) and a 2 B attribute handle to form the ATT PDU.' },
    { zh: 'L2CAP 加 2 B Length 与 2 B CID（BLE 固定 0x0004 为 ATT、0x0006 为 SMP、0x0005 为信令），并可做分片与重组。', en: 'L2CAP prepends 2 B length and 2 B CID (BLE fixed: 0x0004 ATT, 0x0006 SMP, 0x0005 signaling) and handles fragmentation/reassembly.' },
    { zh: 'Link Layer 加 2 B 头（LLID 区分数据/控制、SN/NESN 实现停等重传、MD 表示还有数据），加密时追加 4 B MIC。', en: 'The LL adds a 2 B header (LLID, SN/NESN for stop-and-wait ARQ, MD for more data) plus a 4 B MIC when encrypted.' },
    { zh: 'PHY 加 1 B Preamble、4 B Access Address（数据信道由 CONNECT_REQ 派生）与 3 B CRC，然后 GFSK 调制发射。', en: 'PHY adds a 1 B preamble, 4 B Access Address (derived by CONNECT_REQ) and 3 B CRC, then transmits with GFSK.' },
    { zh: '完整 LL Data PDU 在某一个数据信道上占用空口时间；1 Mbps 时约 (字节数 × 8) µs 加上 IFS 与开销。', en: 'The complete LL Data PDU occupies airtime on one data channel: at 1 Mbps roughly (bytes × 8) µs plus IFS and overhead.' },
    { zh: '接收端 PHY 校验 Preamble / Access Address / CRC，失败即丢弃（CRC 错误会被计入信道质量评估，供 AFH 使用）。', en: 'The receiving PHY validates preamble, access address and CRC; failures are dropped and counted for channel classification (AFH).' },
    { zh: 'Link Layer 检查 SN/NESN 决定是否收下或重传，验证 MIC 后去掉 LL 头，把 payload 交给 L2CAP。', en: 'LL uses SN/NESN to accept or request retransmission, verifies the MIC, strips its header, and hands the payload to L2CAP.' },
    { zh: 'L2CAP 依据 CID 与 Length 重组分片，把 ATT PDU 分发到 CID 0x0004。', en: 'L2CAP reassembles fragments using CID and Length, then dispatches the ATT PDU to CID 0x0004.' },
    { zh: 'ATT 解析 Opcode 与 Handle：若 CCCD 已订阅，这条 Notify 被映射到对应特征值。', en: 'ATT parses opcode and handle; if the CCCD is subscribed, the notification maps to the matching characteristic.' },
    { zh: 'GATT 把 0x2D 交给客户端应用。整个过程中每层只与对端同层「对话」，这就是协议栈的对等原则。', en: 'GATT delivers 0x2D to the client app. Each layer only "talks" to its peer layer — the peer-to-peer principle of a protocol stack.' },
    { zh: '一次完整的 ATT Notify 往返完成：从 2 B 有效数据膨胀到约 27 B 空口帧，开销正是低功耗设计要权衡的部分。', en: 'A full ATT Notify completes: 2 B of useful data becomes ~27 B on air — the overhead that low-power design must trade off.' },
  ],
};

export const EncapsulationVisual: React.FC<{ tick: number }> = ({ tick }) => {
  const { L } = useApp();
  const tx = tick <= 5;
  const flying = tick === 5;
  const stripped = tick >= 6 && tick <= 9 ? 10 - tick : -1;
  const remaining = tick <= 4 ? tick + 1 : tick === 5 ? 5 : Math.max(1, 10 - tick);
  const activeLayer = tx ? tick : stripped >= 0 ? stripped : 0;
  return (
    <div className="encap-grid">
      <div className="encap-stack">
        <div className="encap-stack-label">{tx ? 'TX · Central' : 'TX · done'}</div>
        {ENCAP_LAYERS.map((layer, i) => (
          <div key={i} className={`encap-layer ${tx && i === tick ? 'on' : ''}`} style={{ '--layer-color': layer.color } as React.CSSProperties}>
            <span className="encap-layer-name">{L(layer.name)}</span>
            <span className="encap-layer-header">{L(layer.header)}</span>
          </div>
        ))}
      </div>
      <div className="encap-center">
        <div className={`encap-packet ${flying ? 'flying' : ''}`}>
          {ENCAP_LAYERS.slice(0, remaining).map((layer, i) => (
            <span key={i} className="encap-seg" style={{ background: layer.color }} title={L(layer.header)}>
              <b>{L(layer.name).split(' ')[0]}</b>
              <small>{layer.bytes}</small>
            </span>
          ))}
          {remaining === 0 && <span className="encap-delivered">0x2D → App</span>}
        </div>
        <div className={`encap-air ${flying ? 'on' : ''}`}>
          <span className="encap-wave">≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈</span>
          <span>2.4 GHz · GFSK · 1 Msym/s</span>
        </div>
        <div className="encap-caption">
          {tick <= 4 ? `+ ${L(ENCAP_LAYERS[tick].header)}` : flying ? 'On air' : stripped >= 0 ? `− ${L(ENCAP_LAYERS[stripped].header)}` : tick === 10 ? 'Delivered to GATT' : 'Complete'}
        </div>
      </div>
      <div className="encap-stack">
        <div className="encap-stack-label">RX · Peripheral</div>
        {[...ENCAP_LAYERS].reverse().map((layer, ri) => {
          const i = ENCAP_LAYERS.length - 1 - ri;
          return (
            <div key={i} className={`encap-layer ${!tx && !flying && i === activeLayer ? 'on' : ''}`} style={{ '--layer-color': layer.color } as React.CSSProperties}>
              <span className="encap-layer-name">{L(layer.name)}</span>
              <span className="encap-layer-header">{L(layer.header)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ── 5. LE Secure Connections pairing ──────────────────────────────────
const PAIR_STEPS: { name: Loc; detail: Loc; dir: 'out' | 'in' | 'both'; key: number }[] = [
  { name: { zh: 'Pairing Request / Response', en: 'Pairing Request / Response' }, detail: { zh: 'IO Cap · OOB flag · AuthReq · MaxEncKeySize', en: 'IO Cap · OOB flag · AuthReq · MaxEncKeySize' }, dir: 'both', key: -1 },
  { name: { zh: 'Public Key Exchange', en: 'Public Key Exchange' }, detail: { zh: 'P-256 ECDH，各发 64 B 公钥', en: 'P-256 ECDH, 64 B public keys each' }, dir: 'both', key: 0 },
  { name: { zh: 'Authentication Stage 1', en: 'Authentication Stage 1' }, detail: { zh: 'Numeric Comparison / Passkey / OOB 防 MITM', en: 'Numeric Comparison / Passkey / OOB vs MITM' }, dir: 'both', key: 1 },
  { name: { zh: 'DHKey Check', en: 'DHKey Check' }, detail: { zh: 'f5/f6 派生 MacKey + LTK，交换 16 B 校验值', en: 'f5/f6 derive MacKey & LTK, exchange 16 B check' }, dir: 'both', key: 2 },
  { name: { zh: 'LTK 就绪', en: 'LTK ready' }, detail: { zh: '派生 128 bit 长期密钥 LTK', en: '128-bit Long-Term Key established' }, dir: 'in', key: 2 },
  { name: { zh: 'Start Encryption', en: 'Start Encryption' }, detail: { zh: 'LL_ENC_REQ/RSP → AES-CCM + 4 B MIC', en: 'LL_ENC_REQ/RSP → AES-CCM + 4 B MIC' }, dir: 'out', key: 3 },
  { name: { zh: 'Key Distribution', en: 'Key Distribution' }, detail: { zh: 'IRK · CSRK · EDIV/RAND 供快速重连', en: 'IRK · CSRK · EDIV/RAND for fast reconnection' }, dir: 'both', key: 3 },
];

export const pairingMeta: AnimMeta = {
  id: 'pairing',
  title: { zh: 'LE 安全连接配对流程', en: 'LE Secure Connections Pairing' },
  desc: { zh: '从交换 IO 能力到 AES-CCM 加密链路：ECDH 公钥、防中间人认证、LTK 派生与密钥分发的完整七步。', en: 'From IO capability exchange to an AES-CCM encrypted link: ECDH keys, MITM protection, LTK derivation, and key distribution in seven steps.' },
  icon: IconShield,
  count: PAIR_STEPS.length,
  phases: PAIR_STEPS.map((s) => s.name),
  notes: PAIR_STEPS.map((s, i) => ({
    zh: `阶段 ${i + 1} · ${s.name.zh}：${s.detail.zh}。${i === 1 ? '双方用 P-256 椭圆曲线计算共享 DHKey，窃听者即使拿到公钥也无法算出私钥。' : i === 2 ? 'Numeric Comparison 显示 6 位数字由用户确认，Passkey Entry 输入 6 位密码，OOB 借助 NFC/QR 通道 —— 目的是阻止中间人攻击。' : i === 5 ? '此后每个 LL Data PDU 都附加 4 B MIC，并重放计数保护，链路从明文切换为加密。' : ''}`,
    en: `Stage ${i + 1} · ${s.name.en}: ${s.detail.en}. ${i === 1 ? 'Both sides compute a shared DHKey over P-256; an eavesdropper with the public keys still cannot derive it.' : i === 2 ? 'Numeric Comparison shows 6 digits for user confirmation, Passkey Entry uses a 6-digit code, OOB uses NFC/QR — all to stop MITM.' : i === 5 ? 'Every LL Data PDU now carries a 4 B MIC with replay protection; the link switches from cleartext to encrypted.' : ''}`,
  })),
};

const KEY_LABELS: Loc[] = [
  { zh: 'ECDH', en: 'ECDH' }, { zh: '认证', en: 'Auth' }, { zh: 'LTK', en: 'LTK' }, { zh: 'AES-CCM', en: 'AES-CCM' },
];

export const PairingVisual: React.FC<{ tick: number }> = ({ tick }) => {
  const { L } = useApp();
  return (
    <>
      <svg className="anim-svg" viewBox="0 0 720 360" role="img" aria-label="LE Secure Connections pairing">
        <rect x="26" y="140" width="140" height="76" rx="16" fill="var(--bg-solid)" stroke="var(--brand)" strokeWidth="1.8" />
        <text x="96" y="172" className="t-strong" fontSize="12.5" fontWeight="750" textAnchor="middle">Initiator</text>
        <text x="96" y="192" className="t-muted" fontSize="10" textAnchor="middle">Central</text>
        <rect x="554" y="140" width="140" height="76" rx="16" fill="var(--bg-solid)" stroke="var(--le)" strokeWidth="1.8" />
        <text x="624" y="172" className="t-strong" fontSize="12.5" fontWeight="750" textAnchor="middle">Responder</text>
        <text x="624" y="192" className="t-muted" fontSize="10" textAnchor="middle">Peripheral</text>
        <line x1="166" y1="178" x2="554" y2="178" stroke="var(--border)" strokeDasharray="5 7" />
        {PAIR_STEPS.map((s, i) => {
          const y = 14 + i * 45;
          const on = i === tick;
          const past = i < tick;
          const w = 340;
          const x = 190;
          return (
            <g key={i} opacity={past ? 0.45 : on ? 1 : 0.28}>
              <rect x={x} y={y} width={w} height="36" rx="9"
                fill={on ? 'var(--brand-soft)' : 'var(--bg-subtle)'}
                stroke={on ? 'var(--brand)' : 'var(--border)'} strokeWidth={on ? 1.8 : 1} />
              <text x={x + 12} y={y + 15} className={on ? 't-strong' : 't-muted'} fontSize="11" fontWeight="700">{L(s.name)}</text>
              <text x={x + 12} y={y + 29} className="t-muted" fontSize="9.5">{L(s.detail)}</text>
              <text x={x + w - 14} y={y + 22} className="t-mono" fontSize="11" textAnchor="middle">
                {s.dir === 'out' ? '→' : s.dir === 'in' ? '←' : '↔'}
              </text>
              {on && <circle cx={x + w + 12} cy={y + 18} r="4" fill="var(--brand)" />}
            </g>
          );
        })}
        <text x="26" y="344" className="t-muted" fontSize="10">Key material</text>
        {KEY_LABELS.map((k, i) => {
          const on = i <= PAIR_STEPS[tick].key;
          const x = 130 + i * 130;
          return (
            <g key={i}>
              <rect x={x} y="326" width="112" height="26" rx="8"
                fill={on ? 'var(--ok-soft)' : 'var(--bg-subtle)'} stroke={on ? 'var(--ok)' : 'var(--border)'} />
              <text x={x + 56} y="343" className={on ? 't-strong' : 't-muted'} fontSize="10" textAnchor="middle">{L(k)}</text>
            </g>
          );
        })}
      </svg>
      <div className="anim-inline-meta">
        <span>SMP <b>L2CAP CID 0x0006</b></span>
        <span>ECDH <b>NIST P-256</b></span>
        <span>Encryption <b>AES-CCM · 128-bit</b></span>
      </div>
    </>
  );
};

// ── 6. GFSK modulation ────────────────────────────────────────────────
const BITS = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1];
const BIT_W = 50;
const X0 = 62;
const Y0 = 208;
const AMP = 34;

function wavePath(count: number): string {
  let d = `M ${X0} ${Y0}`;
  for (let k = 0; k < count; k++) {
    const cycles = BITS[k] === 1 ? 4 : 2;
    for (let s = 1; s <= 48; s++) {
      const x = X0 + k * BIT_W + (s / 48) * BIT_W;
      const y = Y0 - AMP * Math.sin(2 * Math.PI * cycles * (s / 48));
      d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
    }
  }
  return d;
}

function lastWavePath(count: number): string {
  if (count === 0) return '';
  const k = count - 1;
  const cycles = BITS[k] === 1 ? 4 : 2;
  let d = `M ${X0 + k * BIT_W} ${Y0}`;
  for (let s = 1; s <= 48; s++) {
    const x = X0 + k * BIT_W + (s / 48) * BIT_W;
    const y = Y0 - AMP * Math.sin(2 * Math.PI * cycles * (s / 48));
    d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}

export const modulationMeta: AnimMeta = {
  id: 'modulation',
  title: { zh: 'GFSK 调制波形', en: 'GFSK Modulation Waveform' },
  desc: { zh: '比特先经高斯滤波平滑，再用频率偏移表示 0/1。逐位绘制波形，直观看到「1 密、0 疏」以及频偏与符号率的关系。', en: 'Bits are Gaussian-filtered, then encoded as carrier frequency deviations. Watch the waveform draw bit by bit: dense cycles for 1, sparse for 0.' },
  icon: IconWave,
  count: BITS.length,
  phases: BITS.map((b, i) => ({ zh: `bit${i} = ${b}`, en: `bit${i} = ${b}` })),
  notes: BITS.map((b, i) => ({
    zh: `第 ${i + 1} 个符号 = ${b}：载波偏移到 f_c ${b ? '+' : '−'} ~250 kHz（规范要求 |f_dev| ≥ 115 kHz）。1 Msym/s 下每符号 1 µs，${b ? '频率更高、波形更密' : '频率更低、波形更疏'}。高斯滤波 (BT = 0.5) 让频率跳变平滑，压缩旁瓣、减少邻道干扰。`,
    en: `Symbol ${i + 1} = ${b}: carrier shifts to f_c ${b ? '+' : '−'} ~250 kHz (spec requires |deviation| ≥ 115 kHz). At 1 Msym/s each symbol is 1 µs, so ${b ? 'higher frequency means denser cycles' : 'lower frequency means sparser cycles'}. Gaussian filtering (BT = 0.5) smooths transitions, suppressing sidebands and adjacent-channel interference.`,
  })),
};

export const ModulationVisual: React.FC<{ tick: number }> = ({ tick }) => {
  const count = tick + 1;
  const bit = BITS[tick];
  return (
    <>
      <svg className="anim-svg" viewBox="0 0 720 300" role="img" aria-label="GFSK waveform">
        <text x="30" y="60" className="t-muted" fontSize="10.5">Bit stream</text>
        {BITS.map((b, i) => {
          const x = X0 + i * BIT_W;
          const on = i === tick;
          const past = i <= tick;
          return (
            <g key={i}>
              <rect x={x} y="40" width={BIT_W - 6} height="30" rx="6"
                fill={on ? 'var(--brand)' : 'var(--bg-subtle)'} stroke={past ? 'var(--border-strong)' : 'var(--border)'} opacity={past ? 1 : 0.4} />
              <text x={x + (BIT_W - 6) / 2} y="60" className={on ? 't-invert' : 't-muted'} fontSize="12" fontWeight="700" textAnchor="middle">{b}</text>
            </g>
          );
        })}
        <line x1="30" y1={Y0} x2="690" y2={Y0} stroke="var(--border)" strokeDasharray="3 5" />
        <text x="30" y="140" className="t-muted" fontSize="10.5">Carrier · f_c ± deviation</text>
        <path d={wavePath(count)} fill="none" stroke="var(--brand)" strokeWidth="2.2" strokeLinejoin="round" opacity="0.75" />
        <path d={lastWavePath(count)} fill="none" stroke="var(--le)" strokeWidth="3" strokeLinejoin="round" />
        <line x1={X0 + tick * BIT_W} y1="96" x2={X0 + tick * BIT_W} y2="262" stroke="var(--le)" strokeDasharray="3 4" opacity="0.6" />
        <text x="30" y="286" className="t-mono" fontSize="10.5">
          bit = {bit} → f_c {bit ? '+' : '−'} 250 kHz · {bit ? '4' : '2'} cycles / symbol · BT = 0.5
        </text>
      </svg>
      <div className="anim-inline-meta">
        <span>LE 1M <b>1 Msym/s · 1 Mbps</b></span>
        <span>Deviation <b>≥ 115 kHz (typ. 250 kHz)</b></span>
        <span>LE 2M <b>2 Msym/s · 2 Mbps</b></span>
      </div>
    </>
  );
};
