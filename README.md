# Node Eye - 区块链节点监控平台

> 多区块链节点监控评估系统 · 支持两种部署方式

[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

---

## 🌟 功能特性

- ✅ **多链支持** - Bitcoin、Ethereum、Litecoin、Dogecoin 等
- ✅ **实时状态** - 在线/离线节点统计
- ✅ **节点详情** - 高度、版本、响应时间、可用率
- ✅ **搜索筛选** - 按地址、状态、排序筛选
- ✅ **分页展示** - 可配置每页数量
- ✅ **国际化** - 中文/英文切换
- ✅ **主题切换** - 浅色/深色主题
- ✅ **邮箱订阅** - 支持 Cloudflare（GitHub 部署）和本地部署

---

## 🚀 快速部署

### 方案一：GitHub 部署（推荐）

```bash
# 1. 部署 Cloudflare Worker（详见 docs/部署指南.md）
# 2. 修改 js/subscription.js: WORKER_URL = '你的 Worker 地址'
# 3. 推送代码到 GitHub
git init && git add . && git commit -m "Deploy" && git push -u origin main
# 4. 启用 GitHub Pages: Settings → Pages → Branch: main
# 5. 启用 Workflow 权限：Settings → Actions → Read and write permissions
```

访问：`https://YOUR_USERNAME.github.io/node-eye/`

### 方案二：本地部署

```bash
# 1. 修改 js/subscription.js: DEPLOY_MODE = 'local'
# 2. 启动服务器
python3 server.py --port 8000
# 3. 访问
http://localhost:8000
```

**详细文档：** [docs/部署指南.md](docs/部署指南.md)

---

## 📁 项目结构

```
node-eye/
├── .github/workflows/
│   └── save-subscription.yml    # GitHub Actions
├── cloudflare-worker/
│   └── worker.js                # Cloudflare Worker 代码
├── css/style.css                # 样式表
├── data/
│   ├── bitcoin.json             # 节点数据
│   ├── chains.json              # 区块链配置
│   └── subscriptions.json       # 订阅数据
├── docs/
│   └── 部署指南.md               # 部署详细文档
├── js/
│   ├── app.js                   # 应用主逻辑
│   ├── chains.js                # 区块链配置
│   ├── i18n.js                  # 国际化
│   ├── renderer.js              # 页面渲染
│   └── subscription.js          # 订阅功能
├── locales/
│   ├── en.json                  # 英文语言包
│   └── zh.json                  # 中文语言包
├── config.json                  # 应用配置
├── index.html                   # 主页面
├── README.md                    # 本文件
└── server.py                    # Python 服务器（本地部署）
```

---

## 📧 订阅功能

### 两种模式

| 模式 | 适用场景 | Token 存储 | 用户登录 |
|------|---------|----------|---------|
| **Cloudflare** | GitHub 部署 | Cloudflare 服务器 | ❌ 无需 |
| **本地** | 本地开发 | 无 | ❌ 无需 |

### 配置方法

编辑 `js/subscription.js`：

```javascript
// GitHub 部署
this.DEPLOY_MODE = 'cloudflare';
this.WORKER_URL = 'https://xxx.xxx.workers.dev';

// 本地部署
this.DEPLOY_MODE = 'local';
this.LOCAL_API_URL = '/api/subscribe';
```

---

## 🔧 配置说明

### config.json

```json
{
  "pageSize": 10,
  "defaultLanguage": "zh",
  "defaultTheme": "light",
  "dataPath": "data/",
  "subscriptionFile": "data/subscriptions.json"
}
```

### 添加区块链

编辑 `data/chains.json`：

```json
{
  "id": "solana",
  "name": "Solana",
  "symbol": "SOL",
  "icon": "◎",
  "color": "#00ffa3",
  "dataFile": "solana*.json"
}
```

---

## 🛠️ 本地开发

### Python 服务器

```bash
python3 server.py --port 8000
```

访问：`http://localhost:8000`

---

## 📖 文档

| 文档 | 内容 |
|------|------|
| [docs/部署指南.md](docs/部署指南.md) | GitHub + Cloudflare 部署详细步骤 |

---

## 📄 许可证

MIT License

---

**版本**: 2.0.0  
**更新日期**: 2026-12-02
