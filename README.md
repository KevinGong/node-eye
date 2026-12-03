# Node Eye - 区块链节点监控平台

> 多区块链节点监控评估系统 · GitHub Pages + Cloudflare Workers 部署  
> 版本：3.0.0

[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)
[![GitHub Pages](https://img.shields.io/badge/GitHub-Pages-blue)](https://pages.github.com)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-orange)](https://workers.cloudflare.com)

---

## 🌟 功能特性

| 功能 | 说明 |
|------|------|
| **多链支持** | Bitcoin、Ethereum、Litecoin、Dogecoin 等 |
| **实时状态** | 在线/离线节点统计，平均响应时间 |
| **节点详情** | 高度、版本、协议、响应时间、小时/日/月可用率 |
| **搜索筛选** | 按 Host、状态（在线/离线）筛选 |
| **排序功能** | 按高度、响应时间、可用率排序 |
| **分页展示** | 可配置每页数量（默认 10 条） |
| **多语言** | 中文/英文切换，支持扩展 |
| **主题切换** | 浅色/深色主题 |
| **邮箱订阅** | Cloudflare Workers 代理，安全存储 Token |

---

## 🚀 快速开始

### 5 分钟部署（GitHub Pages）

```bash
# 1. 克隆项目
git clone https://github.com/KevinGong/node-eye.git
cd node-eye

# 2. 部署 Cloudflare Worker（详见 docs/完整部署与使用指南_最终版.md）
#    - 访问 https://dash.cloudflare.com
#    - Workers & Pages → Create Worker
#    - 复制 cloudflare-worker/worker.js 代码
#    - 配置环境变量：GITHUB_OWNER, GITHUB_REPO, GITHUB_TOKEN

# 3. 修改 js/subscription.js 第 26 行
#    this.WORKER_URL = 'https://xxx.workers.dev'

# 4. 推送代码
git add . && git commit -m "Deploy Node Eye" && git push

# 5. 启用 GitHub Pages
#    Settings → Pages → Branch: main → Save

# 6. 启用 Workflow 权限
#    Settings → Actions → Read and write permissions → Save
```

访问：`https://YOUR_USERNAME.github.io/node-eye/`

---

## 📁 项目结构

```
node-eye/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   └── subscription.md          # 订阅 Issue 模板
│   └── workflows/
│       └── save-subscription.yml    # GitHub Actions（保存订阅）
├── cloudflare-worker/
│   └── worker.js                    # Cloudflare Worker 代码 ⭐
├── css/
│   └── style.css                    # 样式表（支持深浅主题）
├── data/
│   ├── bitcoin_20261127.json        # 节点数据（带时间戳）
│   ├── bitcoin.json                 # 节点数据（兼容旧格式）
│   ├── chains.json                  # 区块链配置
│   └── subscriptions.json           # 订阅数据（自动生成）
├── docs/
│   └── 完整部署与使用指南_最终版.md   # 📖 完整部署文档
├── js/
│   ├── app.js                       # 应用主逻辑
│   ├── chains.js                    # 区块链配置管理
│   ├── i18n.js                      # 国际化模块
│   ├── renderer.js                  # 表格渲染（分页、筛选）
│   └── subscription.js              # 订阅功能 ⭐
├── locales/
│   ├── en.json                      # 英文语言包
│   └── zh.json                      # 中文语言包
├── config.json                      # 应用配置
├── index.html                       # 主页面
├── README.md                        # 本文件
└── server.py                        # Python 服务器（本地部署）
```

---

## 📧 订阅功能

### 架构

```
用户 → GitHub Pages → Cloudflare Worker → GitHub API → Actions → 保存文件
```

### 配置

编辑 `js/subscription.js`：

```javascript
// GitHub 部署（推荐）
this.DEPLOY_MODE = 'cloudflare';
this.WORKER_URL = 'https://xxx.workers.dev';  // 替换为你的 Worker URL

// 本地部署
this.DEPLOY_MODE = 'local';
this.LOCAL_API_URL = '/api/subscribe';
```

### 对比

| 部署方式 | Token 存储 | 用户登录 | 实时性 |
|---------|----------|---------|-------|
| **Cloudflare** | Cloudflare 服务器（加密） | ❌ 无需 | 延迟 1-2 分钟 |
| **本地** | 无 | ❌ 无需 | 实时 |

---

## 🔧 配置说明

### config.json

```json
{
  "pageSize": 10,              // 每页节点数量
  "defaultLanguage": "zh",     // 默认语言：zh=中文，en=English
  "defaultTheme": "light",     // 默认主题：light/dark
  "dataPath": "data/",         // 数据文件路径
  "subscriptionFile": "data/subscriptions.json"
}
```

### 添加区块链

编辑 `data/chains.json`：

```json
{
  "chains": [
    {
      "id": "bitcoin",
      "name": "Bitcoin",
      "symbol": "BTC",
      "icon": "₿",
      "color": "#f7931a",
      "dataFile": "bitcoin_20261202.json"
    },
    {
      "id": "solana",
      "name": "Solana",
      "symbol": "SOL",
      "icon": "◎",
      "color": "#00ffa3",
      "dataFile": "solana_20261202.json"
    }
  ]
}
```

创建对应数据文件 `data/solana_20261202.json`。

---

## 📊 数据格式

### 推荐格式（Endpoints 字典）

```json
{
  "timestamp": "2026-11-27T03:05:28.968162",
  "summary": {
    "total": 650,
    "online": 391,
    "offline": 259,
    "avg_response_time": 2284.77
  },
  "endpoints": {
    "node1.btc.com:50001": {
      "host": "node1.btc.com",
      "port": 50001,
      "ssl": true,
      "status": "online",
      "height": 820500,
      "server_version": "/Satoshi:25.0.0/",
      "protocol_version": 70016,
      "last_seen": "2026-11-27T03:05:00Z",
      "response_time_ms": 150,
      "per_hour": 98.5,
      "per_day": 97.2,
      "per_month": 95.8
    }
  }
}
```

### 兼容格式（Nodes 数组）

```json
{
  "lastUpdate": "2026-11-27T03:05:28.968162",
  "nodes": [
    {
      "host": "node1.btc.com",
      "port": 50001,
      "status": "open",
      "response_time_ms": 150
    }
  ]
}
```

**系统自动识别并使用！**

---

## 🛠️ 本地开发

### Python 服务器（推荐）

```bash
python3 server.py --port 8000
```

访问：`http://localhost:8000`

### Node.js http-server

```bash
npm install -g http-server
http-server -p 8000
```

---

## 📖 文档

| 文档 | 内容 |
|------|------|
| [docs/完整部署与使用指南_最终版.md](docs/完整部署与使用指南_最终版.md) | 📚 完整部署文档（GitHub Pages + Cloudflare + 多语言配置） |

---

## 🔐 安全说明

### Token 存储

- ✅ Token 存储在 Cloudflare 环境变量（加密）
- ✅ 用户无法查看 Token
- ✅ 代码运行在 Cloudflare 边缘网络

### Token 权限

- ✅ 只给 `repo` 权限
- ✅ 仅限特定仓库
- ✅ 定期轮换（建议 3-6 个月）

---

## 💰 费用说明

### Cloudflare Workers 免费额度

- 请求次数：10 万次/天
- CPU 时间：10ms/请求
- 存储：1KB 持久化存储

### GitHub 免费额度

- Pages：无限
- Actions：2000 分钟/月
- API 调用：5000 次/小时


---

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

- Bug 报告：https://github.com/KevinGong/node-eye/issues
- 功能建议：https://github.com/KevinGong/node-eye/discussions

---

## 📄 许可证

MIT License

---

**版本**: 3.0.0  
**更新日期**: 2026-12-03  
**作者**: Node Eye Team
