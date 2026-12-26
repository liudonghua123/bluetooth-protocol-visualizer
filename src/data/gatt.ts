import type { GattService } from './types';

export interface AttributeRow {
  handle: string;
  type: string;
  typeName: { zh: string; en: string };
  permissions: ('read' | 'write' | 'notify' | 'indicate')[];
  value: string;
  kind: 'service' | 'decl' | 'value' | 'descriptor';
  charId?: string;
  serviceId?: string;
}

export const GATT_SERVICES: GattService[] = [
  {
    id: 'hrs',
    name: { zh: '心率服务', en: 'Heart Rate Service' },
    uuid: '0x180D',
    handleRange: '0x0001 – 0x0006',
    characteristics: [
      {
        id: 'hr-meas',
        name: { zh: '心率测量', en: 'Heart Rate Measurement' },
        uuid: '0x2A37',
        handle: '0x0003',
        permissions: ['notify'],
        format: { zh: 'Flags(1B) + BPM(16bit LE) + RR 间隔', en: 'Flags(1B) + BPM(16-bit LE) + RR interval' },
        initialValue: '00 4B 00',
        simulate: 'heartRate',
      },
      {
        id: 'hr-loc',
        name: { zh: '传感器位置', en: 'Body Sensor Location' },
        uuid: '0x2A38',
        handle: '0x0006',
        permissions: ['read'],
        format: { zh: '枚举值：1 = 胸部 Chest', en: 'Enum: 1 = Chest' },
        initialValue: '01',
      },
    ],
  },
  {
    id: 'bas',
    name: { zh: '电池服务', en: 'Battery Service' },
    uuid: '0x180F',
    handleRange: '0x0007 – 0x000A',
    characteristics: [
      {
        id: 'battery',
        name: { zh: '电量', en: 'Battery Level' },
        uuid: '0x2A19',
        handle: '0x0009',
        permissions: ['read', 'notify'],
        format: { zh: '1 字节百分比 (0–100)', en: '1-byte percentage (0–100)' },
        initialValue: '5A',
        simulate: 'battery',
      },
    ],
  },
  {
    id: 'led',
    name: { zh: '自定义设备控制', en: 'Custom Device Control' },
    uuid: '0000ff10-0000-1000-8000-00805f9b34fb',
    handleRange: '0x000B – 0x000D',
    characteristics: [
      {
        id: 'led-state',
        name: { zh: 'LED 开关状态', en: 'LED State' },
        uuid: '0000ff11-0000-1000-8000-00805f9b34fb',
        handle: '0x000D',
        permissions: ['read', 'write'],
        format: { zh: '1 字节：0x00 关 / 0x01 开', en: '1 byte: 0x00 off / 0x01 on' },
        initialValue: '00',
        simulate: 'led',
      },
    ],
  },
];

export const ATTRIBUTE_ROWS: AttributeRow[] = [
  { handle: '0x0001', type: '0x2800', typeName: { zh: '主服务声明', en: 'Primary Service' }, permissions: ['read'], value: '0x180D', kind: 'service', serviceId: 'hrs' },
  { handle: '0x0002', type: '0x2803', typeName: { zh: '特征声明', en: 'Characteristic' }, permissions: ['read'], value: 'Notify · 0x0003 · 0x2A37', kind: 'decl', charId: 'hr-meas', serviceId: 'hrs' },
  { handle: '0x0003', type: '0x2A37', typeName: { zh: '心率测量值', en: 'Heart Rate Measurement' }, permissions: ['notify'], value: '00 4B 00', kind: 'value', charId: 'hr-meas', serviceId: 'hrs' },
  { handle: '0x0004', type: '0x2902', typeName: { zh: 'CCCD 配置', en: 'CCCD' }, permissions: ['read', 'write'], value: '00 00', kind: 'descriptor', charId: 'hr-meas', serviceId: 'hrs' },
  { handle: '0x0005', type: '0x2803', typeName: { zh: '特征声明', en: 'Characteristic' }, permissions: ['read'], value: 'Read · 0x0006 · 0x2A38', kind: 'decl', charId: 'hr-loc', serviceId: 'hrs' },
  { handle: '0x0006', type: '0x2A38', typeName: { zh: '传感器位置值', en: 'Body Sensor Location' }, permissions: ['read'], value: '01', kind: 'value', charId: 'hr-loc', serviceId: 'hrs' },
  { handle: '0x0007', type: '0x2800', typeName: { zh: '主服务声明', en: 'Primary Service' }, permissions: ['read'], value: '0x180F', kind: 'service', serviceId: 'bas' },
  { handle: '0x0008', type: '0x2803', typeName: { zh: '特征声明', en: 'Characteristic' }, permissions: ['read'], value: 'Read, Notify · 0x0009 · 0x2A19', kind: 'decl', charId: 'battery', serviceId: 'bas' },
  { handle: '0x0009', type: '0x2A19', typeName: { zh: '电量值', en: 'Battery Level' }, permissions: ['read', 'notify'], value: '5A', kind: 'value', charId: 'battery', serviceId: 'bas' },
  { handle: '0x000A', type: '0x2902', typeName: { zh: 'CCCD 配置', en: 'CCCD' }, permissions: ['read', 'write'], value: '00 00', kind: 'descriptor', charId: 'battery', serviceId: 'bas' },
  { handle: '0x000B', type: '0x2800', typeName: { zh: '主服务声明', en: 'Primary Service' }, permissions: ['read'], value: '0xFF10 (128-bit)', kind: 'service', serviceId: 'led' },
  { handle: '0x000C', type: '0x2803', typeName: { zh: '特征声明', en: 'Characteristic' }, permissions: ['read'], value: 'Read, Write · 0x000D · 0xFF11', kind: 'decl', charId: 'led-state', serviceId: 'led' },
  { handle: '0x000D', type: '0xFF11', typeName: { zh: 'LED 状态值', en: 'LED State' }, permissions: ['read', 'write'], value: '00', kind: 'value', charId: 'led-state', serviceId: 'led' },
];
