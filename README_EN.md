# Grade Review Multi-Department Co-signature Progress Printer

Transform the multi-department co-signature nodes in grade review material preparation into a printable progress tracking tool. The system automatically tracks co-signature nodes and outputs a "countdown dashboard + pending signatures list" that can be printed and posted outside the department director's office.

Target users: Medical Affairs Department, Grade Review Office, Information Technology Department.

## Core Features

- **Multi-Department Co-signature Tracking**: Manage co-signature nodes across departments including Medical Affairs, Nursing, IT, Finance, Pharmacy, etc.
- **Countdown Dashboard**: Calculate remaining days based on deadlines, with urgent/normal/overdue classification
- **ASCII Art Printing**: Support direct printing to console or export to text file
- **Automatic Status Progression**: Overdue nodes are automatically marked; nodes automatically advance from Distributed to Signing 3 days before deadline
- **CLI Interaction**: Rich command-line tools supporting material management, co-signature node management, status queries, and report generation

## Tech Stack

- **Runtime**: Node.js 20+
- **Language**: TypeScript
- **Database**: SQLite (better-sqlite3)
- **CLI Framework**: Commander.js
- **Styling**: Chalk (colored output), Ora (loading animations), ASCII Table

## Directory Structure

```
grade-review-signature-printer/
├── data/               # SQLite database directory
├── templates/          # Print template directory
├── src/
│   ├── cli/           # CLI command entry points
│   ├── commands/      # Business command implementations
│   ├── db/            # Database layer (schema, DAL, types)
│   ├── workflow/      # Workflow engine (state machine)
│   ├── countdown/     # Countdown calculation
│   ├── print/         # Print template engine
│   ├── config/        # Configuration management
│   ├── api/           # REST API server
│   ├── web/           # Web viewing interface
│   └── utils/         # Utility functions (logging, backup, version check)
└── tests/             # Unit tests
```

## Usage

### Initialize

```bash
npm run build
node dist/cli/index.js init
```

### Add Material

```bash
node dist/cli/index.js add-material
```

### List Co-signature Nodes

```bash
node dist/cli/index.js list-nodes
```

### Print Countdown Dashboard

```bash
node dist/cli/index.js print-board
```

### Mark as Signed

```bash
node dist/cli/index.js sign --node-id <id>
```

### View Status

```bash
node dist/cli/index.js status
```

## Command List

| Command | Description |
|---------|-------------|
| `init` | Initialize database |
| `add-material` | Add material |
| `list-materials` | List all materials |
| `add-node` | Add co-signature node |
| `list-nodes` | List all co-signature nodes |
| `sign` | Mark node as signed |
| `print-board` | Print countdown dashboard |
| `print-material` | Print co-signature nodes for a material |
| `status` | Show overall progress |
| `countdown` | Show countdown list |
| `overdue` | Show overdue nodes |
| `report` | Generate periodic report |
| `web` | Start web viewing interface |
| `api` | Start REST API server |

## Example Output

```
╔════════════════════════════════════════════════════════════════╗
║           Grade Review Multi-Department Co-sign - Countdown      ║
╠════════════════════════════════════════════════════════════════╣
║  Material Name         │ Department │ Days Left │ Status        ║
╠════════════════════════════════════════════════════════════════╣
║  Medical Record Mgmt  │ Medical    │   3 days  │ ⚠️ Urgent      ║
║  Drug Inventory Mgmt  │ Pharmacy   │   7 days  │ ✓ Normal      ║
║  Equipment Records    │ IT         │  Overdue  │ 🔴 Overdue    ║
╚════════════════════════════════════════════════════════════════╝
```

---

## Support the Author

If you find this project helpful, feel free to buy me a coffee! ☕

![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| Chain | Address |
|-------|---------|
| BTC | `bc1qc0f5tv577z7yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |
