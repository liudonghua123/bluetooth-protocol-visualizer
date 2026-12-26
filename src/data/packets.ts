import type { PacketSpec } from './types';

export const PACKETS: PacketSpec[] = [
  {
    id: 'adv-ind',
    title: { zh: 'BLE 广播包 ADV_IND', en: 'BLE Advertising PDU (ADV_IND)' },
    tech: 'le',
    layer: 'LL · Advertising Channel',
    note: {
      zh: '广播包在 37/38/39 信道上发送，接入地址固定 0x8E89BED6，CRCInit 固定 0x555555。PDU 头用 4 bit 表示类型，Length 为 6 bit（0–31 B）。',
      en: 'Sent on channels 37/38/39 with fixed Access Address 0x8E89BED6 and CRCInit 0x555555. Header encodes PDU type in 4 bits and payload length in 6 bits.',
    },
    fields: [
      { name: { zh: '前导码', en: 'Preamble' }, bits: '8', size: '1 B', desc: { zh: '固定 0xAA，用于符号同步', en: 'Fixed 0xAA for symbol sync' } },
      { name: { zh: '接入地址', en: 'Access Address' }, bits: '32', size: '4 B', desc: { zh: '广播固定 0x8E89BED6', en: 'Fixed 0x8E89BED6 for advertising' } },
      { name: { zh: 'PDU 头', en: 'Header' }, bits: '16', size: '2 B', desc: { zh: 'PDU Type(4b) + ChSel/TxAdd/RxAdd + Length(6b)', en: 'Type(4b) + flags + Length(6b)' } },
      { name: { zh: '广播者地址', en: 'AdvA' }, bits: '48', size: '6 B', desc: { zh: '广播设备的公开或随机地址', en: 'Advertiser public or random address' } },
      { name: { zh: '广播数据', en: 'AdvData' }, bits: '0–248', size: '0–31 B', desc: { zh: '若干 Length + AD Type + AD Data 结构', en: 'Length + AD Type + AD Data structures' } },
      { name: { zh: 'CRC', en: 'CRC' }, bits: '24', size: '3 B', desc: { zh: '由 CRCInit 与 PDU 计算', en: 'Computed with CRCInit over the PDU' } },
    ],
    terms: ['advind', 'ad', 'advchannel', 'addresstype'],
    hex: 'AA 8E 89 BE D6 00 1C 03 11 22 33 44 55 66 02 01 06 0A 09 42 6C 75 65 54 6F 6F 74 68 03 03 0D 18',
  },
  {
    id: 'll-data',
    title: { zh: 'BLE 链路层数据包', en: 'BLE Link Layer Data PDU' },
    tech: 'le',
    layer: 'LL · Data Channel',
    note: {
      zh: '连接态每个数据包的 Access Address 由 CONNECT_REQ 随机指定，用于区分不同链路；加密后 Payload 尾部附加 4 B MIC，CRC 仍覆盖整包并位于最后。',
      en: 'In Connected state the Access Address is randomized per link by CONNECT_REQ. Encrypted PDUs append a 4-byte MIC inside the payload; the 3-byte CRC remains last.',
    },
    fields: [
      { name: { zh: '前导码', en: 'Preamble' }, bits: '8 / 16', size: '1–2 B', desc: { zh: 'LE 1M/Coded 为 0xAA/0x55；LE 2M 为 2 B', en: '0xAA/0x55 on 1M/Coded; 2 bytes on LE 2M' } },
      { name: { zh: '接入地址', en: 'Access Address' }, bits: '32', size: '4 B', desc: { zh: '连接专用随机值，需满足跳频平衡约束', en: 'Per-link random value with transition constraints' } },
      { name: { zh: 'LL 头', en: 'LL Header' }, bits: '16', size: '2 B', desc: { zh: 'LLID(2b) + NESN/SN + MD + Length(8b)', en: 'LLID(2b) + NESN/SN + MD + Length(8b)' } },
      { name: { zh: 'LL 载荷', en: 'Payload' }, bits: '0–2040', size: '0–255 B', desc: { zh: 'L2CAP 报文；加密时含 4 B MIC', en: 'L2CAP PDU; includes 4 B MIC when encrypted' } },
      { name: { zh: 'CRC', en: 'CRC' }, bits: '24', size: '3 B', desc: { zh: '接收失败则触发 ARQ 重传', en: 'Failure triggers ARQ retransmission' } },
    ],
    terms: ['ll', 'crc', 'aesccm', 'connectreq'],
    hex: 'AA 5A 3C 1E 7B 0C 13 02 01 00 0A 0F 4B 00 A1 B2 C3',
  },
  {
    id: 'ad-structure',
    title: { zh: '广播数据 AD 结构', en: 'Advertising Data (AD) Structure' },
    tech: 'le',
    layer: 'GAP · AdvData / ScanRspData',
    note: {
      zh: '31 字节广播载荷由多个 TLV 结构拼接：Length = AD Type(1 B) + AD Data 的长度。Host 在 HCI_LE_Set_Advertising_Data 中组装，Controller 只负责发送。',
      en: 'The 31-byte payload concatenates TLV structures where Length counts AD Type (1 B) + AD Data. Assembled by the Host via HCI_LE_Set_Advertising_Data.',
    },
    fields: [
      { name: { zh: 'Length', en: 'Length' }, bits: '8', size: '1 B', desc: { zh: 'AD Type + AD Data 的总字节数', en: 'Byte count of AD Type + AD Data' } },
      { name: { zh: 'AD Type', en: 'AD Type' }, bits: '8', size: '1 B', desc: { zh: '如 0x01 Flags、0x09 完整设备名、0xFF 厂商数据', en: '0x01 Flags, 0x09 Complete Name, 0xFF Manufacturer Data' } },
      { name: { zh: 'AD Data', en: 'AD Data' }, bits: '0–240', size: '0–30 B', desc: { zh: '类型对应的内容，不能超过 31 B 总载荷', en: 'Type-specific bytes within the 31 B payload' } },
    ],
    terms: ['ad', 'advertising', 'gap', 'uuid'],
    hex: '02 01 06 0A 09 42 6C 75 65 54 6F 6F 74 68 03 03 0D 18 05 09 01 36 3C',
  },
  {
    id: 'att-write',
    title: { zh: 'ATT Write Request / Notification', en: 'ATT Write Request / Notification' },
    tech: 'le',
    layer: 'ATT · L2CAP CID 0x0004',
    note: {
      zh: 'ATT PDU 最短 3 字节（Opcode + Handle + 可选 Value）。Write Request（0x12）需要 0x13 响应；Write Command（0x52）无响应；Notification（0x1B）由 Server 主动发出且无响应。',
      en: 'An ATT PDU is at least 3 bytes (Opcode + Handle + optional Value). Write Request (0x12) expects 0x13; Write Command (0x52) and Notification (0x1B) are unacknowledged.',
    },
    fields: [
      { name: { zh: 'Opcode', en: 'Opcode' }, bits: '8', size: '1 B', desc: { zh: '0x12 Write Req / 0x1B Notify / 0x0A Read Req', en: '0x12 Write Req / 0x1B Notify / 0x0A Read Req' } },
      { name: { zh: 'Attribute Handle', en: 'Attribute Handle' }, bits: '16', size: '2 B', desc: { zh: '小端序，定位 Server 上的目标属性', en: 'Little-endian handle of the target attribute' } },
      { name: { zh: 'Attribute Value', en: 'Attribute Value' }, bits: '0–(MTU-3)×8', size: '0–514 B', desc: { zh: '读取时省略；写入/通知时携带二进制值', en: 'Omitted for reads; carries bytes for writes/notifications' } },
      { name: { zh: 'Auth Signature', en: 'Auth Signature' }, bits: '96', size: '0 / 12 B', desc: { zh: '签名写时追加 12 B（含计数器与 MAC）', en: '12 B counter + MAC for signed writes' } },
    ],
    terms: ['att', 'handle', 'cccd', 'notify', 'mtu'],
    hex: '12 04 00 00 01  <- Write CCCD 0x0004 = 0x0100 (Notify ON)\n1B 03 00 00 4B 00 <- Notify HR 0x0003 = 75 BPM',
  },
  {
    id: 'classic-acl',
    title: { zh: '经典蓝牙 ACL 数据包', en: 'Classic Bluetooth ACL Packet' },
    tech: 'classic',
    layer: 'Baseband · Connection Slot',
    note: {
      zh: '每个 ACL 包以 72 bit 接入码开头（主设备 LT_ADDR 派生），后接 54 bit 包头与有效载荷。包头末尾 8 bit HEC 校验包头，包尾 16 bit CRC 校验载荷。',
      en: 'Each ACL packet starts with a 72-bit access code (derived from master LT_ADDR), followed by a 54-bit header, payload, and 16-bit CRC. An 8-bit HEC protects the header.',
    },
    fields: [
      { name: { zh: '接入码', en: 'Access Code' }, bits: '72', size: '9 B', desc: { zh: '同步 + 寻址 + 链路识别', en: 'Sync, addressing, and link identification' } },
      { name: { zh: '包头', en: 'Packet Header' }, bits: '54', size: '6.75 B', desc: { zh: 'LLID(2b) + FLOW(1b) + ARQN(1b) + SEQN(1b) + HEC(8b) 等', en: 'LLID, FLOW, ARQN, SEQN, HEC and flags' } },
      { name: { zh: '有效载荷', en: 'Payload' }, bits: '0–2712', size: '0–339 B', desc: { zh: 'DH1 ≤ 27 B，DH3 ≤ 183 B，DH5 ≤ 339 B', en: 'DH1 ≤ 27 B, DH3 ≤ 183 B, DH5 ≤ 339 B' } },
      { name: { zh: 'CRC', en: 'CRC' }, bits: '16', size: '2 B', desc: { zh: '只校验有效载荷，失败触发 ARQN = NAK', en: 'Covers payload only; errors yield ARQN = NAK' } },
    ],
    terms: ['acl', 'slot', 'edr', 'crc'],
    hex: 'AccessCode(72b) | LLID=10 FLOW=1 ARQN=1 SEQN=0 | L2CAP Len+CID(0x0040) | RFCOMM UIH | CRC16',
  },
  {
    id: 'l2cap-header',
    title: { zh: 'L2CAP 基本帧头', en: 'L2CAP Basic Frame Header' },
    tech: 'both',
    layer: 'L2CAP · over ACL / LE LL',
    note: {
      zh: '所有 L2CAP 信道上的 PDU 都以 4 字节基本头开始：2 B Payload Length + 2 B CID。接收端按 CID 分发到 SDP、RFCOMM、ATT、SMP 或信令通道。',
      en: 'Every L2CAP PDU begins with a 4-byte basic header: 2 B payload length + 2 B CID, which routes the SDU to SDP, RFCOMM, ATT, SMP, or signaling.',
    },
    fields: [
      { name: { zh: 'Payload Length', en: 'Payload Length' }, bits: '16', size: '2 B', desc: { zh: '不含 4 B 头部的信息载荷长度', en: 'Information payload length excluding header' } },
      { name: { zh: 'Channel ID', en: 'Channel ID' }, bits: '16', size: '2 B', desc: { zh: '0x0001 SDP / 0x0004 ATT / 0x0005 SMP / ≥0x0040 动态', en: '0x0001 SDP / 0x0004 ATT / 0x0005 SMP / ≥0x0040 dynamic' } },
      { name: { zh: 'Information Payload', en: 'Information Payload' }, bits: '8×N', size: '≤ MTU', desc: { zh: '上层协议 PDU，必要时经分段重组', en: 'Upper-layer PDU, segmented if needed' } },
    ],
    terms: ['l2cap', 'cid', 'mtu'],
    hex: '08 00 04 00  12 04 00 00 01   <- Len=8, CID=0x0004 (ATT), Write CCCD',
  },
];
