# Node Eye - 区块链节点监控平台

> 多区块链节点监控评估系统 · 纯静态部署 · 订阅功能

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
- ✅ **邮箱订阅** - 支持 GitHub 静态部署和本地部署

---

## 🚀 快速部署

### 方案一：GitHub 静态部署（推荐）

```bash
# 1. 修改 js/subscription.js: DEPLOY_MODE = 'github'

# 2. 推送代码到 GitHub
git init
git add .
git commit -m "Deploy Node Eye"
git remote add origin https://github.com/YOUR_USERNAME/node-eye.git
git push -u origin main

# 3. 启用 GitHub Pages: Settings → Pages → Branch: main

# 4. 启用 Workflow 权限：Settings → Actions → Read and write permissions
```

访问：`https://YOUR_USERNAME.github.io/node-eye/`

**详细文档：** [docs/GitHub 部署指南.md](docs/GitHub 部署指南.md)

### 方案二：本地服务器部署

```bash
# 1. 修改 js/subscription.js: DEPLOY_MODE = 'local'

# 2. 启动服务器
python3 server.py --port 8000

# 3. 访问
http://localhost:8000
```

**详细文档：** [docs/本地部署文档.md](docs/本地部署文档.md)

---

## 📁 项目结构

```
node-eye/
├── .github/workflows/
│   └── save-subscription.yml    # GitHub Actions（GitHub 部署）
├── css/
│   └── style.css                # 样式表
├── data/
│   ├── bitcoin.json             # 节点数据
│   ├── chains.json              # 区块链配置
│   └── subscriptions.json       # 订阅数据
├── docs/
│   ├── GitHub 部署指南.md        # GitHub 部署详细文档
│   └── 本地部署文档.md           # 本地部署详细文档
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
└── server.py                    # Python 服务器（本地部署）
```

---

## 📧 订阅功能

### 两种模式对比

| 模式 | 适用场景 | 保存方式 | 实时性 |
|------|---------|---------|--------|
| **GitHub** | 公开网站 | GitHub Actions 自动 Commit | 延迟 1-2 分钟 |
| **本地** | 本地开发/内网 | Python API 直接写入 | 实时 |

### 配置方法

编辑 `js/subscription.js`：

```javascript
// GitHub 部署
this.DEPLOY_MODE = 'github';
this.GITHUB_OWNER = 'KevinGong';
this.GITHUB_REPO = 'node-eye';

// 本地部署
this.DEPLOY_MODE = 'local';
this.LOCAL_API_URL = '/api/subscribe';
```

### 订阅数据格式

`data/subscriptions.json`：

```json
{
  "subscriptions": [
    {
      "email": "user@example.com",
      "chain": "bitcoin",
      "subscribed_at": "2026-12-02T07:15:00Z"
    }
  ]
}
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

### 添加新区块链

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

创建对应数据文件 `data/solana_20261202.json`。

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
| [docs/GitHub 部署指南.md](docs/GitHub 部署指南.md) | GitHub 静态部署详细步骤 |
| [docs/本地部署文档.md](docs/本地部署文档.md) | 本地服务器部署指南 |
| [docs/订阅功能实现.md](docs/订阅功能实现.md) | 订阅功能技术说明 |

---

## 📄 许可证

MIT License

---

**版本**: 1.1.0  
**更新日期**: 2026-12-02
