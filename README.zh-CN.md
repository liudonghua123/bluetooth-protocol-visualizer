# 蓝牙协议全景图（Bluetooth Protocol Atlas）

[English](README.md)

一个面向 **经典蓝牙 BR/EDR** 与 **低功耗蓝牙 BLE** 的交互式动态科普应用：从 2.4 GHz 射频信道到 GATT 属性，覆盖完整握手时序、报文字节结构与 71 条可检索术语。

**在线地址：** https://liudonghua123.github.io/bluetooth-protocol-visualizer/

## 功能亮点

- **双协议栈对照** — BR/EDR（PHY → Baseband → LMP → HCI → L2CAP → RFCOMM/SDP → GAP/Profiles）与 LE（PHY → LL → HCI → L2CAP → SMP/ATT → GATT → GAP）并排呈现；点击任意层查看职责、典型 PDU 与关联术语。
- **交互全流程演示** — 支持播放/暂停/单步/调速的时序图：
  - 经典蓝牙：Inquiry → FHS → Paging → ACL 链路 → LMP → SSP → E0 加密 → SDP → L2CAP/RFCOMM → SPP 数据
  - 低功耗蓝牙：ADV_IND → Scan → CONNECT_REQ → 连接事件 → PHY 更新 → SMP 配对 → LE Secure Connections ECDH → AES-CCM → 服务/特征发现 → CCCD 订阅 → 通知/读写
- **频谱与 AFH 跳频模拟** — 79 × 1 MHz BR/EDR 信道与 40 × 2 MHz LE 信道对照、Wi-Fi 1/6/11 频带叠加、点击标记干扰信道并观察跳频集合收缩。
- **报文解剖** — ADV_IND、LL 数据包、AD 结构、ATT PDU、经典 ACL 与 L2CAP 帧头的位/字节布局及 HEX 示例。
- **GATT 实验台** — 扮演 Central 执行服务发现、读/写特征、切换 CCCD 通知，实时查看 ATT 操作码与载荷日志。
- **连接参数计算器** — 校验 `connInterval` / `slaveLatency` / `supervisionTimeout` 的规范约束，估算从机射频占空比与 LE 1M/2M/Coded 理论吞吐。
- **71 条双语术语词典** — 分类筛选、全文搜索，并从任意流程步骤或协议层一键跳转定位。
- **界面控制** — 中英双语（按浏览器语言自动选择）、跟随系统/浅色/深色主题、可配置导航栏位置（左侧/顶部/底部）、动态浅色背景、移动端响应式、全 SVG 图标无 emoji。

## 技术栈

- Vite 6 + React 18 + TypeScript
- 纯 CSS 设计系统（CSS 变量 + SVG 动效，无重型 UI/动画依赖）
- GitHub Actions + `peaceiris/actions-gh-pages@v4`

## 本地开发

```bash
npm install
npm run dev
```

生产构建：

```bash
npm run build
npm run preview
```

`vite.config.ts` 默认将 `base` 设为 `/bluetooth-protocol-visualizer/` 以适配 GitHub Pages 项目站点；若部署在其他路径，可通过环境变量覆盖：

```bash
VITE_BASE=/ npm run build
```

## 自动部署

推送到 `main` 分支会触发 `.github/workflows/deploy.yml`：使用 `npm ci` 安装依赖、构建 `dist/`，并通过 `GITHUB_TOKEN` 将产物推送到 `gh-pages` 分支，无需个人访问令牌。

## 目录结构

```text
src/
  components/   # 动态可视化与交互组件
  data/         # 协议栈、流程、术语、报文与 GATT 数据模型
  i18n/         # 语言、主题、导航位置状态与双语文案
  styles/       # CSS 设计系统
  App.tsx
.github/workflows/deploy.yml
```

## 参考资料

内容基于公开的 Bluetooth Core Specification（BR/EDR 与 LE）概念整理，仅用于技术科普。参见 [Bluetooth SIG Core Specification](https://www.bluetooth.com/specifications/specs/core-specification-6-0/)。

## 许可协议

[MIT](LICENSE)
