# 等级评审多部门会签进度打印台

将等级评审材料准备中的多部门会签节点做成可打印的进度追踪工具。系统自动追踪会签节点，输出「倒计时看板+待签署清单」，打印出来贴在科主任门口。

适用对象：医务科、等级评审办、信息科。

## 核心功能

- **多部门会签追踪**：管理医务科/护理部/信息科/财务科/药剂科等部门的会签节点
- **倒计时看板**：根据截止日期计算剩余天数，输出紧急/正常/超时分级
- **ASCII 艺术打印**：支持直接打印到控制台或导出为文本文件
- **状态自动推进**：超时节点自动标记，deadline 前3天自动从 Distributed 推进到 Signing
- **CLI 交互**：丰富的命令行工具，支持材料管理、会签节点管理、状态查询、报告生成

## 技术栈

- **运行时**：Node.js 20+
- **语言**：TypeScript
- **数据库**：SQLite（better-sqlite3）
- **CLI 框架**：Commander.js
- **样式**：Chalk（彩色输出）、Ora（加载动画）、ASCII Table

## 目录结构

```
grade-review-signature-printer/
├── data/               # SQLite 数据库目录
├── templates/          # 打印模板目录
├── src/
│   ├── cli/           # CLI 命令入口
│   ├── commands/      # 各业务命令实现
│   ├── db/            # 数据库层（schema、DAL、types）
│   ├── workflow/      # 工作流引擎（状态机）
│   ├── countdown/     # 倒计时计算
│   ├── print/         # 打印模板引擎
│   ├── config/        # 配置管理
│   ├── api/           # REST API 服务器
│   ├── web/           # Web 查看界面
│   └── utils/         # 工具函数（日志、备份、版本检查）
└── tests/             # 单元测试
```

## 使用方法

### 初始化

```bash
npm run build
node dist/cli/index.js init
```

### 添加材料

```bash
node dist/cli/index.js add-material
```

### 展示会签节点

```bash
node dist/cli/index.js list-nodes
```

### 打印倒计时看板

```bash
node dist/cli/index.js print-board
```

### 标记签署

```bash
node dist/cli/index.js sign --node-id <id>
```

### 查看状态

```bash
node dist/cli/index.js status
```

## 命令列表

| 命令 | 描述 |
|------|------|
| `init` | 初始化数据库 |
| `add-material` | 添加材料 |
| `list-materials` | 列出所有材料 |
| `add-node` | 添加会签节点 |
| `list-nodes` | 列出所有会签节点 |
| `sign` | 标记节点已签署 |
| `print-board` | 打印倒计时看板 |
| `print-material` | 打印某材料的会签节点 |
| `status` | 显示整体进度 |
| `countdown` | 显示倒计时列表 |
| `overdue` | 显示超时节点 |
| `report` | 生成周期报告 |
| `web` | 启动 Web 查看界面 |
| `api` | 启动 REST API 服务器 |

## 示例输出

```
╔════════════════════════════════════════════════════════════════╗
║           等级评审多部门会签 - 倒计时看板                       ║
╠════════════════════════════════════════════════════════════════╣
║  材料名称           │ 负责部门  │ 剩余天数 │ 状态              ║
╠════════════════════════════════════════════════════════════════╣
║  病历管理规范       │ 医务科   │   3天    │ ⚠️ 紧急           ║
║  药品库存管理       │ 药剂科   │   7天    │ ✓ 正常           ║
║  设备维护记录       │ 信息科   │  超时    │ 🔴 已超时         ║
╚════════════════════════════════════════════════════════════════╝
```

---

## 支持作者

如果您觉得这个项目对您有帮助，欢迎打赏支持！
Wechat:gdgdmp
![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| 币种 | 地址 |
|------|------|
| BTC | `bc1qc0f5tv577z7yt59tw8qaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |