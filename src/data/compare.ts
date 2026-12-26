import type { CompareRow } from './types';

export const COMPARISON: CompareRow[] = [
  {
    dimension: { zh: '设计目标', en: 'Design goal' },
    classic: { zh: '持续吞吐、低时延音频与串口替代', en: 'Sustained throughput, low-latency audio, cable replacement' },
    le: { zh: '间歇小包、纽扣电池数年续航', en: 'Intermittent small packets, multi-year coin-cell life' },
  },
  {
    dimension: { zh: '调制与速率', en: 'Modulation & rate' },
    classic: { zh: 'GFSK 1 Mbps；EDR π/4-DQPSK 2 Mbps、8DPSK 3 Mbps', en: 'GFSK 1 Mbps; EDR π/4-DQPSK 2 Mbps, 8DPSK 3 Mbps' },
    le: { zh: 'LE 1M / LE 2M / LE Coded (500 / 125 kbps)', en: 'LE 1M / LE 2M / LE Coded (500 / 125 kbps)' },
    terms: ['edr', 'lephy', 'codedphy'],
  },
  {
    dimension: { zh: '信道划分', en: 'Channel plan' },
    classic: { zh: '79 × 1 MHz（2402–2480 MHz）', en: '79 × 1 MHz (2402–2480 MHz)' },
    le: { zh: '40 × 2 MHz：37 数据 + 3 广播', en: '40 × 2 MHz: 37 data + 3 advertising' },
    terms: ['advchannel', 'afh'],
  },
  {
    dimension: { zh: '跳频方式', en: 'Hopping' },
    classic: { zh: '约 1600 hops/s，625 µs 时隙逐时隙跳频', en: '~1600 hops/s, per 625 µs slot' },
    le: { zh: '每连接事件跳一次，(ch + hopIncrement) mod 37', en: 'Once per connection event, (ch + hopIncrement) mod 37' },
    terms: ['hop', 'slot', 'anchoring'],
  },
  {
    dimension: { zh: '发现与建链', en: 'Discovery & connection' },
    classic: { zh: 'Inquiry (GIAC) → FHS → Paging → ACL', en: 'Inquiry (GIAC) → FHS → Paging → ACL' },
    le: { zh: 'Advertising → Scan → CONNECT_REQ → Connection Event', en: 'Advertising → Scan → CONNECT_REQ → Connection Event' },
    terms: ['inquiry', 'paging', 'advertising', 'connectreq'],
  },
  {
    dimension: { zh: '链路层状态机', en: 'Link layer' },
    classic: { zh: 'Baseband + Link Manager (LMP)，主/从角色', en: 'Baseband + Link Manager (LMP), Master/Slave' },
    le: { zh: 'LL 多状态机，Central / Peripheral 角色', en: 'Multi-state LL, Central / Peripheral roles' },
    terms: ['lmp', 'll'],
  },
  {
    dimension: { zh: '数据承载', en: 'Data transport' },
    classic: { zh: 'ACL 数据 + SCO/eSCO 语音；L2CAP → RFCOMM → Profile', en: 'ACL data + SCO/eSCO voice; L2CAP → RFCOMM → Profile' },
    le: { zh: 'L2CAP 固定信道 → ATT → GATT（或信用流控信道）', en: 'L2CAP fixed channels → ATT → GATT (or credit-based)' },
    terms: ['acl', 'sco', 'rfcomm', 'att'],
  },
  {
    dimension: { zh: '服务发现', en: 'Service discovery' },
    classic: { zh: 'SDP（CID 0x0001），按 UUID 查服务与 RFCOMM 通道', en: 'SDP (CID 0x0001): UUID → service & RFCOMM channel' },
    le: { zh: 'GATT 发现（0x2800 / 0x2803），按句柄读写', en: 'GATT discovery (0x2800 / 0x2803), handle-based I/O' },
    terms: ['sdp', 'readbygroup', 'handle'],
  },
  {
    dimension: { zh: '安全与加密', en: 'Security' },
    classic: { zh: 'SSP (ECDH) + E0 流加密；SCO 语音不加密', en: 'SSP (ECDH) + E0 stream cipher; SCO voice unencrypted' },
    le: { zh: 'LE Secure Connections (P-256 ECDH) + AES-CCM + MIC', en: 'LE Secure Connections (P-256 ECDH) + AES-CCM + MIC' },
    terms: ['ssp', 'e0', 'lesc', 'aesccm'],
  },
  {
    dimension: { zh: '连接间隔与休眠', en: 'Interval & sleep' },
    classic: { zh: '625 µs 时隙调度；Sniff / Hold / Park 节能', en: '625 µs slot scheduling; Sniff / Hold / Park' },
    le: { zh: '7.5 ms – 4 s 连接间隔 + 从机延迟跳过事件', en: '7.5 ms – 4 s interval + slave latency skipping' },
    terms: ['conninterval', 'slavelatency', 'sniff'],
  },
  {
    dimension: { zh: '拓扑', en: 'Topology' },
    classic: { zh: '星形：1 主最多 7 活跃从（Scatternet 可互联）', en: 'Star: 1 master up to 7 active slaves (Scatternet)' },
    le: { zh: '星形（连接）+ 广播（一对多）+ Mesh（应用层组网）', en: 'Star (connections) + broadcast + Mesh (application layer)' },
  },
  {
    dimension: { zh: '典型应用', en: 'Typical use cases' },
    classic: { zh: '无线耳机/音箱、车载免提、键鼠、串口模块', en: 'Headsets, speakers, car hands-free, keyboards, serial modules' },
    le: { zh: '手环心率、传感器标签、智能锁、信标、LE Audio', en: 'Fitness trackers, sensors, smart locks, beacons, LE Audio' },
    terms: ['a2dp', 'hfp', 'spp', 'notify'],
  },
];
