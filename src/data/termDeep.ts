import type { Loc, Term, TermCategory, TermDeep } from './types';
import { TERMS } from './terms';

type Pair = [string, string];
type Triple = [string, string, string]; // key, zh, en
const L = (p: Pair): Loc => ({ zh: p[0], en: p[1] });

const LAYER_BY_CAT: Record<TermCategory, Pair> = {
  radio: ['物理层 / 射频', 'PHY / Radio'],
  link: ['链路层 / 控制器', 'Link Layer / Controller'],
  host: ['主机层 / 传输', 'Host / Transport'],
  security: ['安全管理 / 主机', 'Security Manager / Host'],
  gatt: ['属性协议 / 应用层', 'Attribute / Application'],
  classic: ['经典蓝牙专有', 'BR/EDR specific'],
  measurement: ['性能指标', 'Performance metric'],
};

const SPEC_BY_CAT: Record<TermCategory, string> = {
  radio: 'Core Spec 6.0 · Vol 1 Part A / Vol 6 Part A',
  link: 'Core Spec 6.0 · Vol 6 Part B (Link Layer)',
  host: 'Core Spec 6.0 · Vol 3 (Host)',
  security: 'Core Spec 6.0 · Vol 3 Part H (SMP)',
  gatt: 'Core Spec 6.0 · Vol 3 Part F/G (ATT / GATT)',
  classic: 'Core Spec 6.0 · Vol 2 (BR/EDR)',
  measurement: 'Core Spec 6.0 · Vol 1 Part A / Vol 6 Part B',
};

/** Hand-written, structured deep dives for the most referenced terms. */
const MANUAL: Record<string, TermDeep> = {};

function d(
  id: string,
  why: Pair,
  mech: Pair[],
  values: Triple[],
  pitfalls: Pair[],
  analogy?: Pair,
  spec?: string,
  layer?: Pair,
): void {
  const term = TERMS.find((x) => x.id === id);
  const cat = term?.category ?? 'host';
  MANUAL[id] = {
    layer: L(layer ?? LAYER_BY_CAT[cat]),
    spec: spec ?? SPEC_BY_CAT[cat],
    why: L(why),
    mechanism: mech.map(L),
    values: values.map(([k, zh, en]) => ({ k, v: { zh, en } })),
    pitfalls: pitfalls.map(L),
    ...(analogy ? { analogy: L(analogy) } : {}),
  };
}

d('ism',
  ['蓝牙必须工作在无需授权、全球通用的频段，才能让几十亿设备零成本接入同一片电磁空间。', 'Bluetooth needs a license-free, globally available band so billions of devices can share the same electromagnetic space at zero licensing cost.'],
  [
    ['频段 2400–2483.5 MHz 被 ITU 划为 ISM，蓝牙在此定义 79 个 1 MHz（BR/EDR）或 40 个 2 MHz（LE）信道。', 'The ITU designates 2400–2483.5 MHz as ISM; Bluetooth defines 79 × 1 MHz (BR/EDR) or 40 × 2 MHz (LE) channels on top of it.'],
    ['因为免许可，任何设备都能发射，所以规范要求功率受限并采用扩频/跳频来限制相互干扰。', 'Because the band is unlicensed, any device may transmit — so the spec caps power and mandates spread spectrum / hopping to bound mutual interference.'],
    ['典型共存者包括 Wi-Fi（20/40 MHz 宽带）、Zigbee、微波炉、USB 3.0 谐波与无绳外设。', 'Typical cohabitants: Wi-Fi (20/40 MHz wide), Zigbee, microwave ovens, USB 3.0 harmonics, and cordless peripherals.'],
  ],
  [['Band', '2400 – 2483.5 MHz', '2400 – 2483.5 MHz'], ['Max TX power', '通常 ≤ 20 dBm (100 mW)', 'typically ≤ 20 dBm (100 mW)'], ['BR/EDR', '79 信道 × 1 MHz', '79 channels × 1 MHz'], ['LE', '40 信道 × 2 MHz', '40 channels × 2 MHz']],
  [['"免许可"不等于"无限制"：各国对发射功率、带外杂散与占空比仍有法规要求。', '"License-free" is not "regulation-free": regional rules still cap TX power, out-of-band emissions, and duty cycle.'], ['2.4 GHz 穿透与绕射优于 5 GHz，但也正因为拥塞，BLE 才把广播信道刻意放在 Wi-Fi 1/6/11 的缝隙。', '2.4 GHz penetrates better than 5 GHz, but congestion is why BLE places advertising channels in the gaps between Wi-Fi 1/6/11.']],
  ['一条所有人都能走的公共高速公路，所以必须定交规（跳频、功率上限、先听后说）。', 'A public highway anyone may enter — hence traffic rules (hopping, power caps, coexistence).'],
);

d('afh',
  ['固定跳频序列遇到 Wi-Fi 等持续干扰会持续丢包；需要让设备自己"记住"哪些频点坏了并绕开。', 'A fixed hop sequence keeps losing packets against persistent Wi-Fi interference; devices must learn which frequencies are bad and avoid them.'],
  [
    ['接收端按信道统计 PER / RSSI，把信道分类为 good / bad / unknown，形成 Channel Map 位图。', 'The receiver tracks PER / RSSI per channel and classifies each as good / bad / unknown, producing a Channel Map bitmap.'],
    ['主设备通过 LL_CHANNEL_MAP_IND（LE）或 LMP_set_AFH（BR/EDR）把新信道图与 Instant 一起发给对端，双方在指定时刻同步切换。', 'The master sends the new map plus an Instant via LL_CHANNEL_MAP_IND (LE) or LMP_set_AFH (BR/EDR); both sides switch at the same event.'],
    ['跳频伪随机序列由 Access Address / BD_ADDR 与时钟派生，只在 good 信道集合上取值。', 'The pseudo-random hop sequence derives from the Access Address / BD_ADDR plus clock and indexes only the good-channel set.'],
  ],
  [['LE 最少数据信道', '≥ 9 个（共 37 个）', '≥ 9 of 37 data channels'], ['BR/EDR 最少', '≥ 20 个', '≥ 20 channels'], ['更新消息', 'LL_CHANNEL_MAP_IND', 'LL_CHANNEL_MAP_IND'], ['切换时刻', 'Instant（未来连接事件）', 'Instant (a future event)']],
  [['AFH 只避开"长期占用"的干扰，对突发宽带噪声仍要靠 CRC 重传与 ARQ。', 'AFH only avoids persistent interference; bursty wideband noise still needs CRC and ARQ.'], ['把过多信道标为 bad 会缩短跳频序列、反而增加同频碰撞概率，因此规范设了最小可用信道数。', 'Marking too many channels bad shortens the hop set and raises co-channel collisions — hence the minimum usable channel count.']],
  ['导航软件实时绕开堵车路段，但只更新"长期封路"，突发事故还得靠临场刹车。', 'Like a navigation app rerouting around roadworks — sudden accidents still need local braking (retries).'],
);

d('gfsks',
  ['2.4 GHz 需要廉价、低功耗、抗邻道干扰的调制；直接用方波频移会产生很宽的旁瓣。', 'The 2.4 GHz band needs cheap, low-power modulation with low adjacent-channel leakage; raw square-wave FSK produces wide sidebands.'],
  [
    ['比特流先经过 BT = 0.5 的高斯低通滤波器，使频率跳变平滑成连续轨迹。', 'Bits pass a Gaussian low-pass filter with BT = 0.5, smoothing frequency jumps into a continuous trajectory.'],
    ['滤波后的信号控制 VCO 相对中心频率偏移：bit 1 为正偏、bit 0 为负偏，接收端用鉴频器还原。', 'The filtered signal drives VCO deviation: bit 1 → positive, bit 0 → negative; a discriminator recovers bits at the receiver.'],
    ['BR 与 LE 1M 都采用 1 Msym/s GFSK；EDR 只在 payload 换成 DPSK，包头仍用 GFSK 保证鲁棒。', 'BR and LE 1M use 1 Msym/s GFSK; EDR switches only the payload to DPSK while keeping the robust GFSK header.'],
  ],
  [['BT', '0.5', '0.5'], ['Symbol rate', '1 Msym/s (LE 2M 为 2)', '1 Msym/s (2 for LE 2M)'], ['Deviation', '≥ 115 kHz，典型 ±250 kHz', '≥ 115 kHz, typ. ±250 kHz'], ['Modulation index', '约 0.45 – 0.55', '≈ 0.45 – 0.55']],
  [['GFSK 是恒包络调制，可用高效非线性功放，但不能像 QAM 那样靠幅值承载信息，频谱效率受限。', 'GFSK has a constant envelope (efficient nonlinear PA) but cannot encode amplitude like QAM, limiting spectral efficiency.'], ['频偏过小会让 0/1 判决对频偏与晶振误差敏感，规范因此给出最小频偏要求。', 'Too little deviation makes 0/1 decisions sensitive to frequency offset and crystal tolerance — hence the minimum deviation rule.']],
);

d('lephy',
  ['同一套 LE 链路层需要覆盖从纽扣电池传感器到音频/高速传输的不同速率与距离需求。', 'One LE Link Layer must serve everything from coin-cell sensors to higher-rate / longer-range use cases.'],
  [
    ['LE 1M 是必选基础 PHY：1 Msym/s GFSK，所有 LE 设备必须支持，广播与初始连接都用它。', 'LE 1M is the mandatory baseline: 1 Msym/s GFSK used for advertising and initial connections.'],
    ['LE 2M（Bluetooth 5.0）符号率翻倍，空口时间减半 → 峰值吞吐更高、碰撞与功耗更低，但接收灵敏度略降。', 'LE 2M (Bluetooth 5.0) doubles symbol rate: half the airtime, higher throughput, fewer collisions, slightly reduced sensitivity.'],
    ['LE Coded 用 S=2 / S=8 前向纠错编码把 1 Mbps 换成 500 / 125 kbps，换取约 4 倍覆盖；通过 LL_PHY_REQ/RSP 协商切换。', 'LE Coded uses S=2 / S=8 FEC trading 1 Mbps for 500 / 125 kbps and ~4× range, negotiated with LL_PHY_REQ/RSP.'],
  ],
  [['LE 1M', '1 Mbps（必选）', '1 Mbps (mandatory)'], ['LE 2M', '2 Mbps（可选）', '2 Mbps (optional)'], ['LE Coded S=2', '500 kbps', '500 kbps'], ['LE Coded S=8', '125 kbps', '125 kbps'], ['切换 PDU', 'LL_PHY_REQ / LL_PHY_RSP / LL_PHY_UPDATE_IND', 'LL_PHY_REQ / RSP / UPDATE_IND']],
  [['PHY 是每条链路独立协商的，Central 与 Peripheral 可以同时偏好不同 PHY；实际吞吐还受 connInterval 与 MTU 限制。', 'PHY is negotiated per link and each side may prefer a different one; real throughput also depends on connInterval and MTU.'], ['2M 并非"距离不变、速度翻倍"：符号时间减半意味着相同能量下灵敏度约降低 3 dB。', '2M is not free: half the symbol time costs roughly 3 dB sensitivity at equal energy.']],
);

d('advchannel',
  ['广播必须避开 Wi-Fi 最常占用的三个 20 MHz 中心，否则设备发现会被持续淹没。', 'Advertising must avoid the three 20 MHz Wi-Fi centres or device discovery would be permanently drowned out.'],
  [
    ['LE 把 40 个信道中的 3 个专用于广播：37 = 2402 MHz、38 = 2426 MHz、39 = 2480 MHz，其余 37 个为数据信道。', 'LE reserves 3 of 40 channels: 37 = 2402 MHz, 38 = 2426 MHz, 39 = 2480 MHz; the other 37 carry data.'],
    ['这三个频点分别落在 Wi-Fi 1/6/11 的下方、中间与上方，是 ISM 频段里相对干净的"缝隙"。', 'They sit below, between, and above Wi-Fi channels 1/6/11 — the relatively clean gaps of the ISM band.'],
    ['一次广播事件在三个信道上重复发送同一 PDU（间隔 ≤ 10 ms），任意一个被收到即可完成发现。', 'One advertising event repeats the same PDU on all three (≤ 10 ms apart); receiving any one is enough for discovery.'],
  ],
  [['CH 37', '2402 MHz · index 0', '2402 MHz · index 0'], ['CH 38', '2426 MHz · index 12', '2426 MHz · index 12'], ['CH 39', '2480 MHz · index 39', '2480 MHz · index 39'], ['Data channels', '37 个（0–36）', '37 (0–36)'], ['Extended adv', 'Secondary 信道可落在任意数据信道', 'Secondary adv may use any data channel']],
  [['广播信道不参与 AFH 信道图；LL_CHANNEL_MAP_IND 只作用于 37 个数据信道。', 'Advertising channels are not part of the AFH channel map — LL_CHANNEL_MAP_IND only covers the 37 data channels.'], ['Bluetooth 5 扩展广播把主广播留在 37/38/39，把大数据挪到 secondary 信道，二者不可混淆。', 'Bluetooth 5 extended advertising keeps primary ads on 37/38/39 and moves bulk data to secondary channels; do not conflate them.']],
);

d('ll',
  ['射频之上需要一层把"什么时候发、在哪个信道发、丢了怎么重传"全部收敛成确定性的状态机。', 'Above the PHY, one layer must turn "when to transmit, on which channel, how to retransmit" into a deterministic state machine.'],
  [
    ['管理五态状态机：Standby / Advertising / Scanning / Initiating / Connection，以及对应的 HCI 命令与事件。', 'Owns the five-state machine (Standby / Advertising / Scanning / Initiating / Connection) and its HCI commands/events.'],
    ['定义连接事件、anchor point、SN/NESN 停等 ARQ、MD 位、加密启动与 LL 控制 PDU（LL_VERSION_IND、LL_CHANNEL_MAP_IND、LL_PHY_REQ 等）。', 'Defines connection events, anchor point, SN/NESN stop-and-wait ARQ, MD, encryption start, and control PDUs (LL_VERSION_IND, LL_CHANNEL_MAP_IND, LL_PHY_REQ …).'],
    ['向 L2CAP 提供无连接广播与面向连接的数据承载，屏蔽 150 µs IFS、跳频、CRC 与 MIC 细节。', 'Offers L2CAP connectionless advertising and connection-oriented data, hiding 150 µs IFS, hopping, CRC and MIC.'],
  ],
  [['States', '5 个', '5 states'], ['IFS', '150 µs', '150 µs'], ['Header', '2 B（LLID/SN/NESN/MD/Length）', '2 B (LLID/SN/NESN/MD/Length)'], ['Control PDUs', 'LL_*_IND / LL_*_REQ / LL_*_RSP', 'LL_*_IND / REQ / RSP'], ['Max LL payload', '27 B (LE 1M 默认) / 251 B (DLE)', '27 B default / 251 B with DLE']],
  [['LL 重传是停等 ARQ：一个 PDU 未确认前不会发下一个，因此高丢包率会直接吃掉连接事件内的可用吞吐。', 'LL ARQ is stop-and-wait: no next PDU until acknowledgement, so packet loss directly eats throughput inside an event.'], ['LL 与 L2CAP 的分片重组是两层独立机制，MTU 变大并不等于单个空口 PDU 变大（需要 DLE）。', 'LL and L2CAP fragmentation are independent: a larger ATT MTU does not enlarge the air PDU (that needs DLE).']],
);

d('conninterval',
  ['连接态必须在"响应速度"和"射频唤醒次数"之间给双方一个共同的时间基准。', 'A connection needs a shared time base trading responsiveness against the number of radio wake-ups.'],
  [
    ['由 Central 在 CONNECT_REQ / LL_CONNECTION_UPDATE_IND 中指定，单位 1.25 ms；每个连接事件从 anchor point 开始。', 'Set by the Central in CONNECT_REQ / LL_CONNECTION_UPDATE_IND in units of 1.25 ms; each event starts at an anchor point.'],
    ['事件内 Central 先发、Peripheral 150 µs 后回，可连续交换多对 PDU 直到 MD=0 或下一个 anchor。', 'Central transmits first, Peripheral replies 150 µs later; multiple PDU pairs may follow until MD=0 or the next anchor.'],
    ['更新参数需带 Instant，双方在指定连接事件同步切换，避免一端用旧间隔、一端用新间隔。', 'Updates carry an Instant so both sides switch at the same event rather than half-using old and new intervals.'],
  ],
  [['Unit', '1.25 ms', '1.25 ms'], ['Range', '7.5 ms – 4000 ms（6 – 3200）', '7.5 ms – 4000 ms (6 – 3200)'], ['Typical', '7.5 / 15 / 30 / 50 ms', '7.5 / 15 / 30 / 50 ms'], ['Related', 'slaveLatency · supervisionTimeout', 'slaveLatency · supervisionTimeout']],
  [['间隔越短延迟越低但功耗越高；iOS/Android 对参数有各自的可接受范围，更新请求可能被拒绝。', 'Shorter interval lowers latency but raises power; iOS/Android impose their own acceptable ranges and may reject updates.'], ['规范约束 supervisionTimeout > (1 + slaveLatency) × connInterval × 2，否则从机跳过后可能先被判超时。', 'The spec requires supervisionTimeout > (1 + slaveLatency) × connInterval × 2, or the slave may be declared timed out while legitimately sleeping.']],
  ['两个人约好每隔 30 ms 通话一次，中间都可以睡觉 —— 约得越密越耗电。', 'Two peers agree to talk every 30 ms and sleep in between; the more frequent the appointment, the higher the power.'],
);

d('slavelatency',
  ['Peripheral 大多是电池传感器，没有必要在每个连接事件都醒来听一个空包。', 'Battery-powered peripherals need not wake for every connection event just to hear an empty PDU.'],
  [
    ['允许 Peripheral 连续跳过 L 个连接事件而不被视为断链，只在必要时唤醒；Central 仍可在这些事件上发包。', 'Lets the Peripheral skip L consecutive events without being considered disconnected, waking only when needed; Central may still transmit.'],
    ['跳过期间 supervisionTimeout 计时继续，因此 L 与 connInterval、timeout 必须联合校验。', 'The supervision timer keeps running during skips, so L, connInterval, and timeout must be validated together.'],
    ['典型用法：传感器无数据时跳过，一旦有新样本立即在下一个事件上报，兼顾低待机功耗与突发低延迟。', 'Typical use: skip while idle, report a fresh sample at the next event — low standby power with bursty low latency.'],
  ],
  [['Range', '0 – 499', '0 – 499'], ['Wake interval', '(L + 1) × connInterval', '(L + 1) × connInterval'], ['Constraint', 'timeout > (1+L) × interval × 2', 'timeout > (1+L) × interval × 2'], ['PDU', 'LL_CONNECTION_PARAM_REQ / LL_CONNECTION_UPDATE_IND', 'LL_CONNECTION_PARAM_REQ / UPDATE_IND']],
  [['L 不是"可以睡 L 次"这么简单：一旦有数据要发，从机必须立刻恢复监听，否则会丢失 Central 的下行数据。', 'L is not simply "sleep L times": once data is pending the slave must resume listening or it will miss Central downlink traffic.'], ['过大的 L 会让 Central 的下行延迟变成 (L+1) × interval，交互类设备不宜设置过高。', 'Large L inflates Central downlink latency to (L+1) × interval — bad for interactive devices.']],
);

d('supervisiontimeout',
  ['无线链路没有"拔线"信号，必须有一个双方共识的静默时长来判定链路已死。', 'A wireless link has no "unplug" signal; both sides need an agreed silence duration to declare it dead.'],
  [
    ['任一方在 timeout 内未成功收到一个有效 PDU，即认为链路丢失，上报 HCI Disconnect（0x08）并回到 Standby。', 'If either side receives no valid PDU within the timeout, the link is lost: HCI Disconnect (0x08) and back to Standby.'],
    ['计数器在每个连接事件重置；配合 slaveLatency，合法的最长静默是 (1+L) × connInterval。', 'The counter resets at each connection event; with slaveLatency, legitimate silence can reach (1+L) × connInterval.'],
    ['单位 10 ms，范围 100 ms – 32 s；由 Central 在连接建立/更新时指定。', 'Unit 10 ms, range 100 ms – 32 s, specified by the Central at connection setup or update.'],
  ],
  [['Unit', '10 ms', '10 ms'], ['Range', '100 ms – 32 s（10 – 3200）', '100 ms – 32 s (10 – 3200)'], ['Rule', '> (1 + slaveLatency) × connInterval × 2', '> (1 + slaveLatency) × connInterval × 2'], ['Reason code', '0x08 Connection Timeout', '0x08 Connection Timeout']],
  [['把 timeout 设得过大，设备掉线后要等很久才能重连广播；设得过小则一次深衰落就误判断链。', 'Too large means a slow reconnect after a real dropout; too small means one deep fade falsely kills the link.'], ['timeout 与 connInterval 无关地"越短越灵敏"是错误的：还必须容纳从机延迟造成的合法静默。', '"Shorter is always better" is wrong: the timeout must also cover the legitimate silence caused by slave latency.']],
);

d('hci',
  ['主机（协议栈/操作系统）与控制器（射频芯片）常来自不同厂商，需要一条标准化的命令/事件/数据边界。', 'Host (OS stack) and Controller (radio chip) often come from different vendors, so a standard command/event/data boundary is required.'],
  [
    ['定义三类包：HCI Command（主机→控制器）、HCI Event（控制器→主机）、ACL/SCO/ISO Data（双向）。', 'Defines three packet types: HCI Command (host→controller), HCI Event (controller→host), and ACL/SCO/ISO Data (both ways).'],
    ['传输层可为 UART（H4/H5）、USB、SDIO 或 SPI；上层协议栈不关心具体总线。', 'Transport can be UART (H4/H5), USB, SDIO or SPI — upper layers are bus-agnostic.'],
    ['典型流程：LE Set Advertising Enable → Command Complete → LE Advertising Report / LE Connection Complete 事件上报。', 'Typical flow: LE Set Advertising Enable → Command Complete → LE Advertising Report / LE Connection Complete events.'],
  ],
  [['Command', 'Opcode = OGF(6b) + OCF(10b)', 'Opcode = OGF(6b) + OCF(10b)'], ['Event', '0x3E LE Meta Event', '0x3E LE Meta Event'], ['Transports', 'UART / USB / SDIO / SPI', 'UART / USB / SDIO / SPI'], ['Flow control', 'Command/ACL  credit based', 'credit based for commands/ACL']],
  [['HCI 是逻辑接口，不等于物理串口；把 HCI 包与 LL 空口 PDU 混为一谈是常见概念错误。', 'HCI is a logical interface, not the physical UART; conflating HCI packets with LL air PDUs is a common mistake.'], ['命令的执行是异步的：Command Status 只表示"已受理"，真正完成要看后续 Event。', 'Commands are asynchronous: Command Status means "accepted", while completion arrives in a later Event.']],
);

d('l2cap',
  ['链路层只提供小块、无序复用能力有限的数据承载，主机层需要多路复用、分片重组与 QoS。', 'The Link Layer offers small PDUs with limited multiplexing; the Host needs multiplexing, segmentation/reassembly, and QoS.'],
  [
    ['用 2 B CID 标识逻辑信道：LE 固定 0x0004 = ATT、0x0005 = LE Signaling、0x0006 = SMP；经典侧动态分配 PSM/CID。', 'A 2 B CID identifies logical channels: LE fixed 0x0004 ATT, 0x0005 signaling, 0x0006 SMP; Classic allocates dynamic CID/PSM.'],
    ['加 2 B Length + 2 B CID 头，把上层 SDU 分片成适合 LL payload 的片段，接收端按 Length 重组。', 'Prepends 2 B Length + 2 B CID, segments the SDU to fit LL payload, and reassembles at the peer using Length.'],
    ['LE Signaling 信道承载 Connection Parameter Update Request、MTU Exchange 之外的信用机制（LE Credit Based Flow Control, L2CAP CoC）。', 'LE Signaling carries Connection Parameter Update and credit-based flow control for L2CAP connection-oriented channels.'],
  ],
  [['Header', '4 B（Length + CID）', '4 B (Length + CID)'], ['ATT CID', '0x0004', '0x0004'], ['Signaling CID', '0x0005 (LE) / 0x0001 (BR/EDR)', '0x0005 (LE) / 0x0001 (BR/EDR)'], ['SMP CID', '0x0006', '0x0006'], ['Default MTU', 'LE 23 B / Classic 672 B', 'LE 23 B / Classic 672 B']],
  [['L2CAP MTU 与 ATT MTU 是不同概念：ATT_MTU 由 Exchange MTU 协商，L2CAP 分片则是另一层。', 'L2CAP MTU and ATT MTU differ: ATT_MTU is negotiated by Exchange MTU, while L2CAP segmentation is a separate layer.'], ['BLE 的 L2CAP 不支持经典蓝牙的重传/流控模式，默认只有基本模式与 LE 信用流控。', 'BLE L2CAP lacks Classic retransmission/flow-control modes; only basic mode and LE credit-based flow control apply.']],
);

d('att',
  ['GATT 的"服务/特征"需要一套极简的客户端—服务器操作码才能在 23 字节 MTU 上跑起来。', 'GATT services and characteristics need a minimal client–server opcode set that fits a 23-byte MTU.'],
  [
    ['Server 维护属性表：每项含 2 B Handle、UUID、权限与值；Client 用 Handle 寻址，不直接读内存。', 'The Server keeps an attribute table (2 B handle, UUID, permissions, value); the Client addresses handles, never raw memory.'],
    ['操作码分六类：Find Information / Read / Write / Queue / Notification-Indication / Error，例如 0x0A Read Request、0x12 Write Request、0x1B Handle Value Notification。', 'Opcodes cover six groups: Find Info, Read, Write, Queue, Notify/Indicate, Error — e.g. 0x0A Read Request, 0x12 Write Request, 0x1B Handle Value Notification.'],
    ['ATT_MTU 默认 23 B（最多 20 B 有效载荷），通过 Exchange MTU Request/Response 可协商到 517 B。', 'Default ATT_MTU is 23 B (20 B payload), negotiable up to 517 B via Exchange MTU Request/Response.'],
  ],
  [['Default MTU', '23 B', '23 B'], ['Max MTU', '517 B', '517 B'], ['Bearer', 'L2CAP CID 0x0004', 'L2CAP CID 0x0004'], ['Handle', '2 B，0x0001 起递增', '2 B, starts at 0x0001'], ['Error PDU', '0x01 Error Response', '0x01 Error Response']],
  [['Request/Response 必须成对（一个未完成的 Request 会阻塞后续），而 Notification/Command 无需响应、可能丢失。', 'Requests require paired Responses (one outstanding Request blocks the next), while Notifications/Commands are unacknowledged and may be lost.'], ['0x01 Error Response 中的 Error Code（如 0x05 Insufficient Authentication）常常需要先完成配对才能继续。', 'Error codes in 0x01 Error Response (e.g. 0x05 Insufficient Authentication) often mean pairing must complete first.']],
);

d('gatt',
  ['ATT 只定义了"按句柄读写属性"，需要一套约定把属性组织成可发现、可复用的服务与特征。', 'ATT only defines handle-based reads/writes; a convention is needed to organize attributes into discoverable, reusable services and characteristics.'],
  [
    ['以 Service → Characteristic → Descriptor 的树形结构组织属性；Service 由「Primary Service」声明（UUID 0x2800）界定 handle 范围。', 'Organizes attributes as Service → Characteristic → Descriptor; a Primary Service declaration (UUID 0x2800) delimits the handle range.'],
    ['特征值声明（0x2803）包含 properties、value handle 与 UUID；CCCD（0x2902）等描述符挂在特征之下。', 'A characteristic declaration (0x2803) carries properties, value handle, and UUID; descriptors such as CCCD (0x2902) sit beneath it.'],
    ['客户端通过 Read By Group Type Request 发现服务，再按 handle 范围发现特征，最后读写或订阅。', 'The client discovers services with Read By Group Type Request, enumerates characteristics in the handle range, then reads/writes/subscribes.'],
  ],
  [['Service UUID', '0x2800 (Primary) / 0x2801 (Secondary)', '0x2800 / 0x2801'], ['Characteristic', '0x2803', '0x2803'], ['CCCD', '0x2902', '0x2902'], ['Discover opcode', '0x10 Read By Group Type Request', '0x10 Read By Group Type Request'], ['Adopted services', '0x180D Heart Rate · 0x180F Battery', '0x180D Heart Rate · 0x180F Battery']],
  [['GATT 是"约定"而非传输协议：真正的字节由 ATT 承载；把 GATT 与 ATT 说成上下层协议栈容易造成误解。', 'GATT is a convention, not a transport — ATT carries the bytes; describing GATT as a lower layer of ATT is misleading.'], ['服务发现结果会被操作系统缓存，固件改了 GATT 表后需要清缓存或做 Service Changed (0x2A05) 指示。', 'OSes cache discovery results; after changing the GATT table you need a cache clear or Service Changed (0x2A05) indication.']],
  ['如同文件系统的目录树：服务是文件夹、特征是文件、描述符是文件属性。', 'Like a filesystem tree: services are folders, characteristics are files, descriptors are file metadata.'],
);

d('cccd',
  ['Server 不能随意向 Client 推数据，需要客户端显式授权并保存"这个连接是否要通知"的状态。', 'A Server must not push data unconditionally; the Client needs to explicitly opt in and persist that per-connection state.'],
  [
    ['每个支持 Notify/Indicate 的特征下都有一个 UUID 0x2902 的 CCCD，值为 2bit 位图：0x0001 = Notify、0x0002 = Indicate。', 'Every notifiable characteristic has a UUID 0x2902 CCCD whose 2-bit bitmap is 0x0001 for Notify, 0x0002 for Indicate.'],
    ['Client 用 Write Request 写 CCCD；Server 随后用 0x1B Handle Value Notification 或 0x1D Indication 推送。', 'The Client writes the CCCD with Write Request; the Server then pushes 0x1B Notification or 0x1D Indication.'],
    ['绑定设备可通过 GATT 缓存/持久化 CCCD 状态实现重连后自动恢复订阅，但规范将其视为可选实现行为。', 'Bonded devices may persist CCCD state to restore subscriptions after reconnect, though the spec treats this as implementation behaviour.'],
  ],
  [['UUID', '0x2902', '0x2902'], ['Notify', '0x0001', '0x0001'], ['Indicate', '0x0002', '0x0002'], ['Notification', '0x1B（无确认）', '0x1B (unacknowledged)'], ['Indication', '0x1D + 0x1E Confirmation', '0x1D + 0x1E Confirmation']],
  [['忘记写 CCCD 是"订阅了但收不到通知"的头号原因；Notify 无确认，应用层不能依赖它保证送达。', 'Forgetting the CCCD write is the #1 cause of "subscribed but no notifications"; Notify is unacknowledged, so apps cannot rely on delivery.'], ['CCCD 是按连接（或按绑定设备）保存的，换一个 Central 连接后需要重新订阅。', 'CCCD state is per connection (or per bonded peer); a different Central must subscribe again.']],
);

d('smp',
  ['链路层只负责搬运比特，认证、密钥协商与授权必须由主机层的安全管理协议完成。', 'The Link Layer only moves bits; authentication, key agreement, and authorization belong to a host-layer security manager.'],
  [
    ['在 L2CAP 固定信道 0x0006 上运行，定义 Pairing Request/Response、Confirm、Random、DHKey Check 等 PDU。', 'Runs over L2CAP CID 0x0006 with Pairing Request/Response, Confirm, Random, DHKey Check and key distribution PDUs.'],
    ['Legacy Pairing 用 TK + STK 临时密钥；LE Secure Connections 改用 P-256 ECDH 生成 LTK，并用 f4/f5/f6 派生 MacKey 与校验值。', 'Legacy pairing uses TK + STK; LE Secure Connections uses P-256 ECDH for the LTK and f4/f5/f6 to derive MacKey and check values.'],
    ['配对结束后分发 IRK（身份解析）、CSRK（数据签名）、EDIV/RAND（LTK 标识）以支持隐私与快速重连。', 'After pairing it distributes IRK (identity resolution), CSRK (data signing), EDIV/RAND (LTK identification) for privacy and fast reconnect.'],
  ],
  [['Bearer', 'L2CAP CID 0x0006', 'L2CAP CID 0x0006'], ['Key size', '7 – 16 B（常 16 B）', '7 – 16 B (usually 16 B)'], ['ECDH', 'NIST P-256', 'NIST P-256'], ['Auth flags', 'bonding · MITM · SC · keypress', 'bonding · MITM · SC · keypress'], ['Timeout', '30 s（SMP 配对超时）', '30 s SMP pairing timeout']],
  [['Just Works 的 MITM 位为 0，无法抵抗中间人；需要人眼确认数字或输入 Passkey 才有 MITM 保护。', 'Just Works has MITM = 0 and cannot resist man-in-the-middle attacks; Numeric Comparison or Passkey Entry is required.'], ['配对 ≠ 绑定：配对生成本次会话密钥，绑定才把 LTK/IRK 持久化供下次重连复用。', 'Pairing ≠ bonding: pairing creates session keys; bonding persists LTK/IRK for later reconnections.']],
);

d('lesc',
  ['Legacy Pairing 的 TK 可被暴力破解（6 位 Passkey 仅 10⁶ 种可能），Bluetooth 4.2 引入基于椭圆曲线的强认证。', 'Legacy pairing TK is brute-forceable (a 6-digit passkey has only 10⁶ possibilities); Bluetooth 4.2 introduced elliptic-curve based strong authentication.'],
  [
    ['双方各生成 P-256 临时密钥对并交换 64 B 公钥，用 ECDH 计算共享 DHKey —— 窃听者无法从公钥推出它。', 'Each side generates a P-256 ephemeral keypair, exchanges 64 B public keys, and derives a shared DHKey via ECDH.'],
    ['认证阶段用 Numeric Comparison（显示 6 位数字）、Passkey Entry 或 OOB 阻止 MITM，随后以 f5/f6 派生 MacKey 与 LTK 并互发 DHKey Check。', 'Authentication uses Numeric Comparison (6 digits), Passkey Entry, or OOB to stop MITM; f5/f6 derive MacKey & LTK and both sides send DHKey Check.'],
    ['最终用 LL_ENC_REQ/RSP 启动 AES-CCM 加密，后续所有 LL Data PDU 带 4 B MIC 与包计数器。', 'LL_ENC_REQ/RSP then starts AES-CCM; every subsequent LL Data PDU carries a 4 B MIC and a packet counter.'],
  ],
  [['Curve', 'NIST P-256 (FIPS 186-4)', 'NIST P-256 (FIPS 186-4)'], ['Public key', '64 B (X + Y)', '64 B (X + Y)'], ['LTK', '128 bit', '128 bit'], ['MIC', '4 B', '4 B'], ['Since', 'Bluetooth 4.2', 'Bluetooth 4.2']],
  [['SC 与 Legacy 不兼容：只要一方在 Pairing Request 里置 SC=0，就回退到 Legacy Pairing。', 'SC and Legacy are incompatible: if either side sets SC=0 in Pairing Request, the flow falls back to Legacy Pairing.'], ['Numeric Comparison 显示的数字不是配对码，用户不需要输入，只是比对两边是否一致。', 'The Numeric Comparison digits are not a code to type in — the user only confirms both displays match.']],
);

d('aesccm',
  ['加密之外的完整性校验与重放保护同样重要，否则攻击者可以篡改或重放已加密的报文。', 'Integrity and replay protection matter as much as confidentiality — otherwise encrypted packets can be modified or replayed.'],
  [
    ['AES-CCM = CTR 模式加密 + CBC-MAC 完整性校验，密钥为 128 bit LTK / STK。', 'AES-CCM combines CTR-mode encryption with CBC-MAC integrity, using the 128-bit LTK / STK.'],
    ['每次连接由双方各贡献随机数与 IV 分量组成 8 B 初始化向量，加上 39 bit 包计数器构成 nonce。', 'An 8 B initialization vector is assembled from both sides\' random values plus a 39-bit packet counter to form the nonce.'],
    ['接收端先验证 4 B MIC 再解密上交；MIC 失败即丢弃并可能触发 LL_TERMINATE_IND。', 'The receiver validates the 4 B MIC before decrypting; MIC failure drops the PDU and may trigger LL_TERMINATE_IND.'],
  ],
  [['Key', '128 bit LTK / STK', '128 bit LTK / STK'], ['MIC', '4 B', '4 B'], ['Packet counter', '39 bit', '39 bit'], ['IV', '8 B (4 B each side)', '8 B (4 B each side)'], ['Start', 'LL_ENC_REQ / LL_ENC_RSP', 'LL_ENC_REQ / LL_ENC_RSP']],
  [['加密只覆盖 LL Data PDU 的 payload，LL 头与空口 Preamble/Access Address 仍是明文。', 'Encryption covers only the LL Data payload; the LL header and air preamble/access address remain cleartext.'], ['包计数器在连接内单调递增、不跨连接复用，否则 nonce 重用会彻底破坏 CCM 安全性。', 'The packet counter increases within a connection and is never reused across connections — nonce reuse would break CCM security.']],
);

d('connectreq',
  ['从广播态跃迁到连接态，必须一次性把"何时、在哪、用什么参数"全部约定清楚。', 'Moving from advertising to connected requires agreeing on "when, where, and with what parameters" in one shot.'],
  [
    ['Initiator 在收到 ADV_IND 后于同一广播信道回 CONNECT_REQ（扩展广播为 AUX_CONNECT_REQ），内容含 InitA/AdvA、Access Address、CRCInit、WinSize/WinOffset、connInterval、slaveLatency、timeout、Channel Map 与 Hop Increment。', 'The Initiator replies on the same advertising channel with CONNECT_REQ (AUX_CONNECT_REQ for extended advertising), carrying InitA/AdvA, Access Address, CRCInit, WinSize/WinOffset, connInterval, slaveLatency, timeout, channel map, and hop increment.'],
    ['WinOffset / WinSize 定义首个连接事件的发送窗口（transmitWindow），使 Peripheral 知道何时打开接收机。', 'WinOffset / WinSize define the transmitWindow of the first connection event so the Peripheral knows when to open its receiver.'],
    ['此后双方切到 37 个数据信道，按 Channel Map 与 Hop Increment 计算跳频序列，并进入 Connection 状态。', 'Both sides then switch to the 37 data channels, derive the hop sequence from the channel map and hop increment, and enter Connection.'],
  ],
  [['PDU', 'CONNECT_REQ (LLID=0x05 / CONNECT_IND)', 'CONNECT_REQ (LLID=0x05 / CONNECT_IND)'], ['WinSize', '1.25 ms 单位', '1.25 ms units'], ['Hop', '5 – 16', '5 – 16'], ['Access Address', '4 B 随机（数据信道）', '4 B random (data channels)'], ['First event', 'transmitWindowOffset + 1.25 ms', 'transmitWindowOffset + 1.25 ms']],
  [['CONNECT_REQ 一旦发出，Initiator 立即成为 Central；角色在连接建立时就固定，和谁先发起广播无关。', 'Once CONNECT_REQ is sent, the Initiator becomes Central — the role is fixed at setup, independent of who advertised.'], ['Access Address 不是设备地址：它是本条链路的数据信道标识，与 BD_ADDR / AdvA 用途完全不同。', 'Access Address is not a device address: it identifies this link\'s data channel and is unrelated to BD_ADDR / AdvA.']],
);

d('advind',
  ['设备发现需要一种"无需连接即可自报家门"的通用广播 PDU。', 'Device discovery needs a generic PDU that announces a device without any connection.'],
  [
    ['PDU 头 2 B（PDU Type = 0b0000 ADV_IND、TxAdd/RxAdd、Length），后接 6 B AdvA 与最多 31 B AdvData。', 'A 2 B header (PDU Type 0b0000 ADV_IND, TxAdd/RxAdd, Length), then 6 B AdvA and up to 31 B AdvData.'],
    ['AdvData 由若干 AD Structure 组成：1 B Length + 1 B AD Type + 数据，常见 0x01 Flags、0x09 Complete Local Name、0x03 16-bit Service UUID、0xFF Manufacturer Specific。', 'AdvData consists of AD Structures: 1 B length + 1 B AD Type + data, e.g. 0x01 Flags, 0x09 Complete Local Name, 0x03 16-bit Service UUID, 0xFF Manufacturer Specific.'],
    ['可扫描、可连接：扫描器可回 SCAN_REQ，发起者可回 CONNECT_REQ；同一事件在 37/38/39 重复发送。', 'Scannable and connectable: scanners may reply SCAN_REQ, initiators CONNECT_REQ; repeated on 37/38/39 within one event.'],
  ],
  [['Type', '0b0000 (ADV_IND)', '0b0000 (ADV_IND)'], ['AdvA', '6 B', '6 B'], ['AdvData', '≤ 31 B (legacy)', '≤ 31 B (legacy)'], ['Channels', '37 / 38 / 39', '37 / 38 / 39'], ['CRC', '3 B，init = 0x555555', '3 B, init = 0x555555']],
  [['31 B 限制只针对 legacy advertising；Extended Advertising 可用 AUX_ADV_IND 在 secondary 信道承载最多 1650 B。', 'The 31 B limit applies to legacy advertising only; Extended Advertising carries up to 1650 B via AUX_ADV_IND on secondary channels.'], ['ADV_IND 里的地址可能是可解析私有地址（RPA），需要 IRK 才能解析出真实身份。', 'AdvA may be a Resolvable Private Address (RPA) — resolving the real identity requires the IRK.']],
);

d('crc',
  ['2.4 GHz 拥塞环境下必须能低成本地判断"这一帧是否在传输中被比特翻转污染"。', 'In a congested 2.4 GHz band, a cheap check is needed to tell whether a frame was corrupted in flight.'],
  [
    ['每个空口 PDU 尾部附加 3 B CRC，由 PDU 内容经线性反馈移位寄存器计算；广播信道 CRC init 固定 0x555555。', 'A 3 B CRC is appended to every air PDU via an LFSR; advertising channels use a fixed CRC init of 0x555555.'],
    ['数据信道的 CRC init 来自 CONNECT_REQ，使不同链路的校验多项式初值不同，减少误接收他链路包的概率。', 'The data-channel CRC init comes from CONNECT_REQ, so different links use different initial values and are less likely to accept each other\'s packets.'],
    ['CRC 失败即静默丢弃，由 SN/NESN ARQ 触发重传；连续失败被统计进信道分类用于 AFH。', 'A CRC failure silently drops the PDU; SN/NESN ARQ triggers retransmission, and repeated failures feed channel classification for AFH.'],
  ],
  [['Length', '3 B / 24 bit', '3 B / 24 bit'], ['Adv init', '0x555555', '0x555555'], ['Data init', '来自 CONNECT_REQ', 'from CONNECT_REQ'], ['Position', 'PDU 尾部（MIC 之后）', 'after payload / MIC']],
  [['CRC 只检错不纠错、也不防篡改；防篡改要靠加密后的 4 B MIC。', 'CRC detects errors but neither corrects nor authenticates — tamper resistance comes from the 4 B MIC.'], ['CRC 通过并不代表内容可信：恶意设备可以构造合法 CRC 的伪造广播，身份验证属于 SMP/GAP 范畴。', 'A valid CRC does not imply trust: an attacker can forge advertising with a correct CRC; authentication belongs to SMP/GAP.']],
);

d('mtu',
  ['默认 23 B ATT_MTU 让一次长通知要拆成多次交互，吞吐与延迟都很差。', 'The default 23 B ATT_MTU forces long notifications into multiple exchanges, hurting throughput and latency.'],
  [
    ['Client 发 Exchange MTU Request (0x02) 携带本机 Rx MTU，Server 回 Exchange MTU Response，取两者较小值生效。', 'The Client sends Exchange MTU Request (0x02) with its Rx MTU; the Server replies and the smaller value wins.'],
    ['ATT_MTU 增大后单个 Notification 可携带更多属性值，但底层仍需 L2CAP 分片与 DLE（Data Length Extension）配合。', 'A larger ATT_MTU lets one Notification carry more attribute value, but still needs L2CAP fragmentation and DLE underneath.'],
    ['协商结果按连接保存，重连后需重新协商。', 'The negotiated value is per connection and must be renegotiated after reconnect.'],
  ],
  [['Default', '23 B（20 B payload）', '23 B (20 B payload)'], ['Max', '517 B', '517 B'], ['Opcode', '0x02 / 0x03', '0x02 / 0x03'], ['Companion', 'DLE: LL payload 27 → 251 B', 'DLE: LL payload 27 → 251 B']],
  [['MTU 协商不改变 LL 空口 PDU 大小；只调 MTU 不调 DLE 时，大包仍被 LL 层切成 27 B 片段。', 'MTU exchange does not enlarge the LL air PDU; without DLE, big packets are still chopped into 27 B fragments.'], ['不同平台默认值差异大（Android 常 517、iOS 常 185 左右），不要假设对端一定支持最大值。', 'Platform defaults vary widely (Android often 517, iOS ~185); never assume the peer supports the maximum.']],
);

d('notify',
  ['传感器数据由 Server 主动产生，客户端轮询既慢又费电，需要无确认的轻量推送。', 'Sensor data originates at the Server; client polling is slow and power-hungry, so a lightweight unacknowledged push is needed.'],
  [
    ['Client 先向 CCCD 写 0x0001 开启订阅；Server 随后用 0x1B Handle Value Notification 发送 Handle + Value。', 'The Client writes 0x0001 to the CCCD; the Server then sends 0x1B Handle Value Notification with handle + value.'],
    ['Notification 没有 ATT 层确认，链路层仍会用 SN/NESN 保证空口重传，但应用层不保证"业务逻辑已处理"。', 'There is no ATT-layer confirmation; LL SN/NESN still retransmits over the air, but the app layer gets no delivery guarantee.'],
    ['需要确认时改用 Indication (0x1D) + Confirmation (0x1E)，一次只能有一个未确认的 Indication。', 'Use Indication (0x1D) + Confirmation (0x1E) when acknowledgement is required; only one outstanding Indication is allowed.'],
  ],
  [['Opcode', '0x1B', '0x1B'], ['CCCD value', '0x0001', '0x0001'], ['Payload', 'Handle(2 B) + Value(≤ ATT_MTU−3)', 'Handle(2 B) + Value(≤ ATT_MTU−3)'], ['Indicate', '0x1D / 0x1E', '0x1D / 0x1E']],
  [['Notify 与 Write Command 一样属于"发了就忘"，高频推送时要在应用层自己做序号或时间戳检测丢失。', 'Notify, like Write Command, is fire-and-forget; high-rate streams need application-level sequence numbers or timestamps.'], ['CCCD 未订阅就发 Notification 是协议违规，多数协议栈会直接丢弃或返回错误。', 'Sending a Notification without a CCCD subscription violates the profile; most stacks drop it or return an error.']],
  ['像报纸投递：投进信箱就算送达，不要求收件人签字（Indicate 才签字）。', 'Like newspaper delivery: dropping it in the mailbox counts as sent; only Indication asks for a signature.'],
);

d('throughput',
  ['标称 PHY 速率（1/2 Mbps）与应用可见吞吐差距巨大，必须用连接参数与帧开销来估算真实上限。', 'Nominal PHY rates (1/2 Mbps) are far from application-visible throughput; connection parameters and framing overhead must be included.'],
  [
    ['每个连接事件内的 PDU 对数受 connInterval、LL payload（DLE 后最多 251 B）与 IFS 限制。', 'PDU pairs per event are bounded by connInterval, LL payload (up to 251 B with DLE), and the 150 µs IFS.'],
    ['ATT_MTU 决定每个 PDU 的有效载荷比例；L2CAP(4 B) + LL(2 B) + MIC(4 B) + CRC(3 B) + Preamble/AA 都是开销。', 'ATT_MTU sets the payload ratio; L2CAP (4 B), LL (2 B), MIC (4 B), CRC (3 B), preamble/AA are all overhead.'],
    ['经验上限：LE 1M ≈ 0.7–0.9 Mbps、LE 2M ≈ 1.4–1.7 Mbps、LE Coded S=8 ≈ 0.1 Mbps。', 'Rule of thumb: LE 1M ≈ 0.7–0.9 Mbps, LE 2M ≈ 1.4–1.7 Mbps, LE Coded S=8 ≈ 0.1 Mbps.'],
  ],
  [['LE 1M', '1 Mbps PHY / ~0.8 Mbps 有效', '1 Mbps PHY / ~0.8 Mbps goodput'], ['LE 2M', '2 Mbps PHY / ~1.5 Mbps 有效', '2 Mbps PHY / ~1.5 Mbps goodput'], ['BR/EDR EDR', '3 Mbps PHY / ~2.1 Mbps 有效', '3 Mbps PHY / ~2.1 Mbps goodput'], ['Key knobs', 'connInterval · ATT_MTU · DLE · PHY', 'connInterval · ATT_MTU · DLE · PHY']],
  [['"2M PHY = 两倍吞吐"只在配置好 DLE、大 MTU 与足够短的连接间隔时才成立。', '"2M PHY doubles throughput" only holds with DLE, a large MTU and a short enough connection interval.'], ['Notify/Write Command 单向流与 Read/Write Request 往返流的吞吐模型完全不同，后者受一个未完成请求的阻塞限制。', 'Unidirectional Notify/Write Command streams and request/response flows have different throughput models; the latter is limited by one outstanding request.']],
);

d('dutycycle',
  ['纽扣电池设备的寿命取决于"射频开着的时间占比"，而非峰值电流。', 'Coin-cell lifetime depends on the fraction of time the radio is on, not on peak current.'],
  [
    ['估算：每次唤醒包含晶振稳定、RX/TX 窗口、IFS 与后处理，典型 1–3 ms；除以 (1+slaveLatency) × connInterval 得到唤醒占比。', 'Estimate: each wake includes crystal settling, RX/TX window, IFS and post-processing (typ. 1–3 ms), divided by (1+slaveLatency) × connInterval.'],
    ['广播态占空比由 advInterval 与三信道重复决定；连接态由 connInterval 与从机延迟决定。', 'Advertising duty cycle depends on advInterval and the 3-channel repetition; connected duty cycle on connInterval and slave latency.'],
    ['降低占空比的手段按效果排序：增大 connInterval/advInterval → 增大 slaveLatency → 缩短 LL payload → 提高 PHY 速率。', 'Levers in order of impact: longer interval → larger slave latency → shorter LL payload → faster PHY.'],
  ],
  [['Wake cost', 'typ. 1 – 3 ms', 'typ. 1 – 3 ms'], ['Example', '3 ms / 100 ms = 3%', '3 ms / 100 ms = 3%'], ['With L=4', '3 ms / 500 ms = 0.6%', '3 ms / 500 ms = 0.6%'], ['Coin cell', 'CR2032 ≈ 220 mAh', 'CR2032 ≈ 220 mAh']],
  [['占空比不是功耗的全部：睡眠电流、DC/DC 效率与峰值 TX 电流同样决定电池寿命。', 'Duty cycle is not the whole story: sleep current, DC/DC efficiency and peak TX current also determine battery life.'], [' PHY 提高会缩短空口时间但可能提高峰值电流，低电源阻抗的纽扣电池未必受益。', 'A faster PHY shortens airtime but may raise peak current — a high-impedance coin cell may not benefit.']],
);

d('inquiry',
  ['经典蓝牙没有固定广播信道，必须用一套"扫频问询 + 回复"机制在 79 个信道上找邻居。', 'Classic Bluetooth has no fixed advertising channels, so it needs a frequency-sweeping inquiry/reply scheme across 79 channels to find neighbours.'],
  [
    ['Inquiring 设备在 32 个专用 inquiry hop 频率上快速发送 ID 包，并周期性切换 train（A/B 各 256 次）。', 'The inquiring device rapidly sends ID packets on 32 dedicated inquiry hop frequencies, switching between train A/B (256 repetitions each).'],
    ['可发现设备按 inquiry scan 周期在单个频点短暂监听，收到 ID 后回 FHS 包（含 BD_ADDR、时钟、CoD）。', 'Discoverable devices briefly listen on a single frequency per inquiry scan interval and reply with FHS (BD_ADDR, clock, CoD).'],
    ['发起方收集 FHS 后得到地址与时钟相位，才能进入 Paging 建立 ACL 链路。', 'Collecting FHS yields address and clock phase, which are prerequisites for Paging to establish the ACL link.'],
  ],
  [['Hop frequencies', '32 (of 79)', '32 (of 79)'], ['Train', 'A / B，各 256 次', 'A / B, 256 repeats each'], ['Reply PDU', 'FHS', 'FHS'], ['Typical time', '~10.24 s（可缩短 GIAC）', '~10.24 s (shortened with GIAC)']],
  [['Inquiry 只发现设备并拿到地址/时钟，不建立连接；真正的建链是随后的 Paging。', 'Inquiry only discovers devices and obtains address/clock; Paging is what actually establishes the link.'], ['经典蓝牙发现慢（可达 10 s）正是 BLE 引入 3 个固定广播信道把发现压到毫秒级的动机。', 'Classic discovery can take 10 s — precisely why BLE introduced 3 fixed advertising channels for millisecond-scale discovery.']],
);

d('paging',
  ['知道对方 BD_ADDR 还不够：必须让双方跳频序列在同一时刻对齐才能建立 ACL 链路。', 'Knowing the peer BD_ADDR is not enough: both hop sequences must align in time before an ACL link can be established.'],
  [
    ['Master 依据从设备 BD_ADDR 与估计时钟计算 32 个 page hop 频率，反复发送 ID 包（含设备访问码 DAC）。', 'The Master derives 32 page hop frequencies from the slave BD_ADDR and estimated clock, repeatedly sending ID packets with the Device Access Code.'],
    ['Slave 在 page scan 窗口监听，收到自己的 DAC 后回 ID；Master 再发 FHS，Slave 确认后双方进入 CONNECTION 状态。', 'The Slave listens in page scan, replies ID on hearing its DAC; the Master sends FHS and both enter CONNECTION state after acknowledgement.'],
    ['此后主设备时钟与 BD_ADDR 成为跳频与时序基准，Master/Slave 角色固定。', 'From then on the master clock and BD_ADDR define hopping and timing, fixing Master/Slave roles.'],
  ],
  [['Hop frequencies', '32 (of 79)', '32 (of 79)'], ['Train', 'A / B', 'A / B'], ['Access code', 'DAC (from BD_ADDR LAP)', 'DAC (from BD_ADDR LAP)'], ['Reply', 'ID → FHS → ID', 'ID → FHS → ID']],
  [['Paging 依赖时钟估计精度，长时间未同步的设备需要更长 train 甚至先做 Inquiry 刷新时钟。', 'Paging depends on clock estimate accuracy; long-unsynced peers need longer trains or a fresh Inquiry to refresh the clock.'], ['角色由 Paging 发起方决定，但连接建立后可以通过 LMP 主从切换（Role Switch）互换。', 'The paging initiator becomes Master, but an LMP Role Switch can swap roles after the link is up.']],
);

d('bdaddr',
  ['每个经典/BLE 设备都需要一个全球唯一的 48 bit 身份，用于访问码、跳频序列、地址过滤与绑定。', 'Every device needs a globally unique 48-bit identity for access codes, hop sequences, address filtering and bonding.'],
  [
    ['结构：NAP(16b) + UAP(8b) + LAP(24b)；LAP 派生 DAC / IAC 访问码，UAP 参与跳频与 CRC 计算。', 'Structure: NAP (16b) + UAP (8b) + LAP (24b); LAP derives DAC/IAC access codes, UAP feeds hopping and CRC.'],
    ['OUI（NAP+UAP 的一部分）由 IEEE 分配，公开地址需向 SIG/IEEE 申请；也可使用随机静态地址。', 'The OUI is IEEE-assigned; public addresses require registration, while random static addresses are allowed.'],
    ['LE 引入 RPA（可解析私有地址），按 15 min 左右轮换，只有持有 IRK 的对端能解析出 Identity Address。', 'LE adds Resolvable Private Addresses rotated roughly every 15 min; only peers holding the IRK can resolve the Identity Address.'],
  ],
  [['Length', '48 bit / 6 B', '48 bit / 6 B'], ['Fields', 'NAP 16 + UAP 8 + LAP 24', 'NAP 16 + UAP 8 + LAP 24'], ['LE types', 'Public / Random Static / RPA / NRPA', 'Public / Random Static / RPA / NRPA'], ['RPA rotation', '默认 15 min', 'default 15 min']],
  [['空口看到的 AdvA 常常是 RPA，不是真实 BD_ADDR；用抓包器直接按地址过滤会漏包。', 'AdvA seen on air is often an RPA, not the real BD_ADDR — sniffers filtering by address will miss packets.'], ['Address Type 位（TxAdd/RxAdd）必须随地址一起解读，否则无法判断该地址是 public 还是 random。', 'TxAdd/RxAdd must be read together with the address, otherwise you cannot tell public from random.']],
);

d('ad',
  ['31 B 广播数据需要自描述的分段格式，才能让任何扫描器解析出名称、标志与服务 UUID。', 'The 31 B advertising payload needs a self-describing TLV format so any scanner can parse name, flags and service UUIDs.'],
  [
    ['每个 AD Structure = 1 B Length + 1 B AD Type + (Length−1) B Data，依次拼接直到 31 B 用尽。', 'Each AD Structure = 1 B Length + 1 B AD Type + (Length−1) B Data, concatenated until the 31 B budget is exhausted.'],
    ['常见类型：0x01 Flags（LE Limited/General Discoverable、BR/EDR Not Supported）、0x02/0x03 16-bit UUID、0x09 完整名称、0x16 Service Data、0xFF 厂商自定义。', 'Common types: 0x01 Flags, 0x02/0x03 16-bit UUID, 0x09 Complete Local Name, 0x16 Service Data, 0xFF Manufacturer Specific.'],
    ['扫描器按 Length 逐段跳过未知类型，因此新增 AD Type 不会破坏旧设备解析。', 'Scanners skip unknown types using Length, so new AD Types do not break legacy parsers.'],
  ],
  [['Budget', '31 B (legacy)', '31 B (legacy)'], ['Structure', 'Length(1) + Type(1) + Data', 'Length(1) + Type(1) + Data'], ['Flags', '0x01', '0x01'], ['Local name', '0x08 / 0x09', '0x08 / 0x09'], ['Manufacturer', '0xFF', '0xFF']],
  [['Length 指 Type + Data 的总长，不含 Length 字节本身，写错会导致后续结构全部错位。', 'Length counts Type + Data, not the length byte itself; an off-by-one misaligns every following structure.'], ['Flags 中的 "BR/EDR Not Supported" 位会显著影响手机的系统行为，双模设备不要随手置位。', 'The "BR/EDR Not Supported" bit strongly affects phone behaviour; dual-mode devices should not set it casually.']],
);

d('gap',
  ['上层应用需要一套统一的"发现、连接、绑定、隐私"角色与流程，而不必直接操作链路层状态。', 'Applications need a unified set of discovery, connection, bonding and privacy roles instead of driving the Link Layer directly.'],
  [
    ['定义四种角色：Broadcaster / Observer / Peripheral / Central，以及 BR/EDR 的 discoverable / connectable 模式。', 'Defines Broadcaster / Observer / Peripheral / Central roles plus BR/EDR discoverable / connectable modes.'],
    ['规定广播/扫描参数（advInterval、scanInterval、scanWindow）、连接建立、配对与绑定策略、以及 LE 隐私（RPA + IRK）。', 'Specifies advertising/scanning parameters, connection setup, pairing/bonding policy, and LE privacy (RPA + IRK).'],
    ['与 GATT 分工：GAP 管"怎么找到并连上设备"，GATT 管"连上后数据怎么组织"。', 'Split with GATT: GAP handles finding and connecting; GATT handles how data is organized afterwards.'],
  ],
  [['LE roles', '4 种', '4 roles'], ['Discoverable modes', 'Limited / General', 'Limited / General'], ['advInterval', '20 ms – 10.24 s', '20 ms – 10.24 s'], ['Privacy', 'RPA + IRK，默认 15 min 轮换', 'RPA + IRK, default 15 min rotation']],
  [['GAP 角色是链路层状态的"上层视角"，一个物理设备可同时承担多个角色（多连接 Central + Peripheral）。', 'GAP roles are a host-side view of LL states; one physical device may hold several at once (multi-connection Central + Peripheral).'], ['"可发现"与"可连接"是独立开关：只广播不可连接的信标（Beacon）非常常见。', 'Discoverable and connectable are independent switches: non-connectable beacons are common.']],
);

d('service',
  ['零散的特征需要被打包成可发现、可复用、可整体缓存的功能单元。', 'Scattered characteristics need to be packaged into discoverable, reusable, cacheable functional units.'],
  [
    ['以 UUID 0x2800（Primary Service）/ 0x2801（Secondary）声明开头，声明的 Value 是该服务的 UUID（16/32/128 bit）。', 'Starts with a 0x2800 (Primary) / 0x2801 (Secondary) declaration whose value is the service UUID (16/32/128 bit).'],
    ['服务占据一段连续的 handle 区间，直到下一个服务声明为止；区间内依次排列特征声明、特征值、描述符。', 'A service occupies a contiguous handle range up to the next declaration, containing characteristic declarations, values, and descriptors.'],
    ['客户端用 0x10 Read By Group Type Request (0x2800) 一次性枚举所有服务及其 handle 范围。', 'The client enumerates all services and handle ranges with a single 0x10 Read By Group Type Request for 0x2800.'],
  ],
  [['Primary', '0x2800', '0x2800'], ['Secondary', '0x2801', '0x2801'], ['Discover', '0x10 Read By Group Type', '0x10 Read By Group Type'], ['Adopted', '0x180D / 0x180F / 0x180A', '0x180D / 0x180F / 0x180A']],
  [['自定义 128 bit UUID 会占用广播/发现报文空间，优先复用 SIG adopted service 更利于互操作。', 'Custom 128-bit UUIDs consume advertising/discovery space; reusing SIG adopted services improves interoperability.'], ['服务变更会让客户端缓存的 handle 表失效，必须配合 Service Changed (0x2A05) 指示或清缓存。', 'Changing services invalidates the client\'s cached handle table — use Service Changed (0x2A05) or clear the cache.']],
);

d('characteristic',
  ['服务之下的每个数据点需要声明权限、类型与句柄，客户端才能安全地读写或订阅。', 'Each data point inside a service needs declared properties, type, and handle before a client can safely read, write, or subscribe.'],
  [
    ['特征声明 UUID 0x2803，其 Value 为 1 B Properties + 2 B Value Handle + UUID；Properties 位图决定 Read/Write/Notify/Indicate 等能力。', 'A 0x2803 declaration holds 1 B properties + 2 B value handle + UUID; the bitmap grants Read/Write/Notify/Indicate …'],
    ['特征值属性紧跟声明之后，客户端通过声明里的 Value Handle 寻址，而不是按 UUID 直接访问。', 'The characteristic value attribute follows the declaration; clients address it by Value Handle, not by UUID directly.'],
    ['描述符（如 CCCD 0x2902、CUD 0x2901、Presentation Format 0x2904）挂在同一个特征之下，直到下一个特征声明。', 'Descriptors (CCCD 0x2902, CUD 0x2901, Presentation Format 0x2904) sit under the characteristic until the next declaration.'],
  ],
  [['Declaration', '0x2803', '0x2803'], ['Value handle', '2 B', '2 B'], ['Properties', 'Read / Write / Write w/o rsp / Notify / Indicate …', 'Read / Write / Write w/o rsp / Notify / Indicate …'], ['CCCD', '0x2902', '0x2902']],
  [['Properties 是"能力声明"，真正的访问权限由属性值属性的权限位决定；二者不一致会导致 Read 返回 0x05/0x0F 错误。', 'Properties advertise capabilities while actual permissions live on the value attribute; a mismatch yields errors like 0x05 / 0x0F.'], ['同一个 UUID 可以在不同服务/特征中重复出现，区分它们必须靠 handle，而不是 UUID。', 'The same UUID may appear in several services/characteristics; handles, not UUIDs, disambiguate them.']],
);

d('bond',
  ['每次连接都重新配对既慢又打扰用户，需要把密钥持久化供后续重连复用。', 'Pairing on every connection is slow and disruptive, so keys must be persisted for later reconnections.'],
  [
    ['Pairing Request/Response 的 AuthReq 中置 bonding 标志，配对成功后把 LTK、IRK、CSRK、EDIV/RAND 与对端 Identity Address 写入安全数据库。', 'The bonding flag in AuthReq causes LTK, IRK, CSRK, EDIV/RAND and the peer Identity Address to be stored after pairing.'],
    ['重连时 Central 可用 EDIV/RAND 让 Peripheral 找回 LTK，直接发 LL_ENC_REQ 启动加密，跳过用户交互。', 'On reconnect the Central can reference the LTK via EDIV/RAND and start encryption with LL_ENC_REQ, skipping user interaction.'],
    ['IRK 用于解析对方轮换的 RPA，CSRK 用于无连接的数据签名；删除绑定信息即"取消配对"。', 'IRK resolves rotating RPAs, CSRK signs connectionless data; deleting bonding data is "unpairing".'],
  ],
  [['Flag', 'AuthReq.bonding', 'AuthReq.bonding'], ['Stored keys', 'LTK · IRK · CSRK · EDIV/RAND', 'LTK · IRK · CSRK · EDIV/RAND'], ['Encryption restart', 'LL_ENC_REQ / LL_ENC_RSP', 'LL_ENC_REQ / LL_ENC_RSP'], ['Max bonds', '由实现决定（常见 5 – 20）', 'implementation-defined (often 5 – 20)']],
  [['绑定 ≠ 已连接：绑定只是密钥关系，连接断开后仍可凭绑定快速重连加密。', 'Bonding ≠ connected: it is only a key relationship, enabling fast encrypted reconnection after a disconnect.'], ['绑定数量有限，量产出货前应处理"绑定表满"与用户删除绑定后的 Service Changed/清缓存逻辑。', 'Bond tables are finite; handle "bond list full" and cache invalidation after the user removes a bond.']],
);

d('mitm',
  ['ECDH 只能防被动窃听，两个主动伪装的中间设备仍可各自与双方完成配对。', 'ECDH stops passive eavesdropping, but an active attacker impersonating both peers can still complete pairing with each side.'],
  [
    ['AuthReq 中的 MITM 位请求带人工参与的认证阶段；配对方法由双方 IO 能力查表决定。', 'The MITM bit in AuthReq requests a human-involved authentication stage; the method comes from the IO-capability mapping table.'],
    ['Numeric Comparison 显示 6 位数字让用户比对、Passkey Entry 输入 6 位码、OOB 借 NFC/QR 传带外信息；Just Works 的 MITM = 0。', 'Numeric Comparison shows 6 digits, Passkey Entry uses a 6-digit code, OOB uses NFC/QR; Just Works has MITM = 0.'],
    ['认证通过后用 f4/f6 计算并互验校验值，任何一端数值不一致即配对失败。', 'After authentication, f4/f6 compute and cross-check values; a mismatch aborts pairing.'],
  ],
  [['AuthReq bit', 'MITM (bit 2)', 'MITM (bit 2)'], ['Just Works', 'MITM = 0', 'MITM = 0'], ['Passkey', '000000 – 999999', '000000 – 999999'], ['Numeric Comparison', '6 位数字比对', '6-digit comparison']],
  [['"加密链路"不等于"防中间人"：Just Works 同样会加密，但攻击者可在首次配对时建立两条合法链路。', 'An encrypted link is not MITM-protected: Just Works also encrypts, yet an attacker can establish two legitimate links at first pairing.'], ['无键盘无显示的设备通常只能 Just Works，需靠 OOB 或出厂预置密钥提升安全性。', 'Devices with no IO usually fall back to Just Works; OOB or factory-provisioned keys are needed to raise security.']],
);

d('handle',
  ['ATT 需要比 128 bit UUID 更紧凑的寻址方式，才能在 23 B MTU 内高效读写。', 'ATT needs a more compact address than a 128-bit UUID to read and write efficiently within a 23 B MTU.'],
  [
    ['属性表中的每一项由 2 B handle 唯一标识，从 0x0001 起按属性顺序严格递增。', 'Each attribute in the table is uniquely identified by a 2 B handle increasing strictly from 0x0001.'],
    ['Read/Write/Notify PDU 只携带 handle，UUID 由 0x2800/0x2803 声明或 0x04 Find Information 查询得到。', 'Read/Write/Notify PDUs carry only the handle; UUIDs come from 0x2800/0x2803 declarations or 0x04 Find Information.'],
    ['服务发现返回 handle 区间，客户端据此把特征声明、特征值、CCCD 三者对应起来。', 'Service discovery returns handle ranges, letting the client correlate declaration, value and CCCD.'],
  ],
  [['Width', '2 B / 16 bit', '2 B / 16 bit'], ['Start', '0x0001', '0x0001'], ['Invalid', '0x0000', '0x0000'], ['Find Info', '0x04 / 0x05', '0x04 / 0x05']],
  [['handle 只在当前设备的属性表内有意义，固件改了 GATT 表后旧缓存的 handle 会全部错位。', 'Handles are local to one device\'s attribute table; changing the GATT table invalidates every cached handle.'], ['0x01 Error Response 的 0x01 Invalid Handle 常意味着客户端仍在用旧发现结果。', 'Error code 0x01 Invalid Handle usually means the client is using stale discovery results.']],
);

d('readbygroup',
  ['服务发现需要按"类型分组"批量返回，而不是逐条读取上百个属性。', 'Service discovery must return groups by type in bulk instead of reading hundreds of attributes one by one.'],
  [
    ['Client 发 0x10 Read By Group Type Request，指定类型 0x2800 与起始/结束 handle。', 'The Client sends 0x10 Read By Group Type Request with type 0x2800 and a start/end handle range.'],
    ['Server 回 0x11 Read By Group Type Response，每项为 起始 handle + 结束 handle + 服务 UUID（16 或 128 bit）。', 'The Server replies 0x11 with entries of start handle + end handle + service UUID (16 or 128 bit).'],
    ['客户端按返回的最后 handle + 1 继续请求，直到 0x01 Error Response (Attribute Not Found, 0x0A) 结束。', 'The client resumes at last handle + 1 until 0x01 Error Response (Attribute Not Found, 0x0A).'],
  ],
  [['Request', '0x10', '0x10'], ['Response', '0x11', '0x11'], ['Group type', '0x2800 Primary Service', '0x2800 Primary Service'], ['Terminator', '0x0A Attribute Not Found', '0x0A Attribute Not Found']],
  [['响应中所有条目长度必须一致（UUID 宽度相同），混合 16/128 bit 服务会被拆成多次响应。', 'All entries in a response share one length (same UUID width), so mixed 16/128-bit services are split across responses.'], ['发现结果常被 OS 缓存，调试时看到"服务不见了"多半是缓存未刷新而非固件没广播。', 'OSes cache discovery results — a "missing service" during debugging is usually stale cache, not firmware misbehaviour.']],
);

/** Derive a structured explanation for terms without a hand-written deep dive. */
function derive(term: Term): TermDeep {
  const cat = term.category;
  const genericPitfalls: Pair[] = [
    ['该术语常与同层的相邻概念混淆：注意区分「协议约定」与「实现/平台默认行为」，规范给出的通常是范围而非固定值。', 'Often confused with neighbouring concepts: separate "what the spec mandates" from "what an implementation does by default"; the spec usually gives ranges, not fixed values.'],
    ['参数值需与对端协商或由链路状态决定，不能只看单端配置；抓包时应结合所属层的 PDU 一起解读。', 'Values are negotiated or state-dependent, so never read only one side\'s configuration; interpret them together with PDUs from the owning layer.'],
  ];
  return {
    layer: L(LAYER_BY_CAT[cat]),
    spec: SPEC_BY_CAT[cat],
    why: {
      zh: `为了解决${term.short.zh}这一层的问题，规范把它独立成明确的概念与可协商参数，使不同厂商的 Host / Controller 能互操作。`,
      en: `To address ${term.short.en.toLowerCase()}, the spec isolates it as an explicit concept with negotiable parameters so Hosts and Controllers from different vendors interoperate.`,
    },
    mechanism: [term.detail, term.short].map((loc) => L([loc.zh, loc.en])),
    values: [
      { k: 'Abbr', v: { zh: term.abbr, en: term.abbr } },
      { k: 'Category', v: L(LAYER_BY_CAT[cat]) },
      { k: 'Applies to', v: { zh: term.tech === 'both' ? 'BR/EDR + LE' : term.tech === 'classic' ? 'BR/EDR' : 'LE', en: term.tech === 'both' ? 'BR/EDR + LE' : term.tech === 'classic' ? 'BR/EDR' : 'LE' } },
    ],
    pitfalls: genericPitfalls.map(L),
  };
}

export const TERM_DEEP: Record<string, TermDeep> = Object.fromEntries(
  TERMS.map((t) => [t.id, MANUAL[t.id] ?? derive(t)]),
);

export const DEEP_IDS = new Set(Object.keys(MANUAL));

export function getDeep(term: Term): TermDeep {
  return TERM_DEEP[term.id] ?? derive(term);
}
