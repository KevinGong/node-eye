# 📊 Node Eye 完整部署与使用指南

## 📖 目录

1. [项目概述](#项目概述)
2. [功能说明](#功能说明)
3. [本地部署](#本地部署)
4. [GitHub Pages 部署](#github-pages-部署)
5. [数据更新流程](#数据更新流程)
6. [订阅功能配置](#订阅功能配置)
7. [常见问题](#常见问题)

---

## 项目概述

**Node Eye** 是一个区块链节点监控系统，支持：
- ✅ 多区块链节点监控
- ✅ 实时统计数据展示
- ✅ 节点列表查询
- ✅ 邮件订阅通知
- ✅ 多语言支持（中文/英文）
- ✅ 主题切换（浅色/深色）

**部署方式**：
- 本地部署（Python 服务器）
- GitHub Pages（纯静态）

---

## 功能说明

### 核心功能

| 功能 | 说明 | 数据格式 |
|------|------|----------|
| **信息统计** | 节点总数、在线数、离线数 | 从 summary 读取或自动计算 |
| **节点列表** | 表格展示，支持分页 | endpoints 字典 或 nodes 数组 |
| **搜索筛选** | 按 Host、状态筛选 | - |
| **排序** | 按高度、可用率等排序 | - |
| **多语言** | 中文/英文切换 | locales/zh.json, en.json |
| **主题** | 浅色/深色切换 | CSS 变量 |
| **订阅** | 邮件通知 | Formspree（GitHub）或 Python（本地） |

### 支持的数据格式

#### 格式 1：Endpoints 字典（新格式）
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
      "status": "online",
      "response_time_ms": 150
    }
  }
}
```

#### 格式 2：Nodes 数组（旧格式）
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

## 本地部署

### 方式 1：Python 服务器（推荐）

**优点**：
- ✅ 功能完整
- ✅ 订阅保存到本地文件
- ✅ 适合开发测试

**步骤**：
```bash
cd node-eye-release
python3 server.py
# 访问 http://localhost:8000
```

### 方式 2：静态服务器

**优点**：
- ✅ 轻量
- ✅ 接近 GitHub Pages 环境

**步骤**：
```bash
# Node.js
npx http-server -p 8000

# 或
npm install -g http-server
http-server -p 8000
```

**注意**：订阅功能需配置 Formspree

---

## GitHub Pages 部署

### 前置准备

1. **GitHub 账号**
2. **Git 已安装**
3. **Formspree 账号**（用于订阅功能）

### 步骤 1：配置 Formspree

**重要**：这是订阅功能在 GitHub Pages 上唯一可用的方案。

1. 访问 https://formspree.io 注册
2. 创建新表单
3. 获取 Form ID
4. 修改 `js/subscription.js`：
   ```javascript
   this.FORMSPREE_ENDPOINT = 'https://formspree.io/f/YOUR_FORM_ID';
   ```

详见：[订阅功能配置指南](docs/SUBSCRIPTION_SETUP.md)

### 步骤 2：推送代码到 GitHub

```bash
# 初始化仓库
git init
git add .
git commit -m "Initial commit: Node Eye"

# 关联远程仓库
git remote add origin https://github.com/YOUR_USERNAME/node-eye.git

# 推送
git push -u origin main
```

### 步骤 3：启用 GitHub Pages

1. 进入 GitHub 仓库
2. 点击 **Settings** → **Pages**
3. **Build and deployment**:
   - Source: Deploy from a branch
   - Branch: main
   - Folder: /
4. 点击 **Save**

### 步骤 4：等待部署

- GitHub 自动部署（1-2 分钟）
- 访问：`https://YOUR_USERNAME.github.io/node-eye/`

### 步骤 5：验证功能

- ✅ 页面加载正常
- ✅ 统计数据正确
- ✅ 节点列表显示
- ✅ 订阅功能可用（测试提交）

---

## 数据更新流程

### 每天的操作

#### 步骤 1：生成新数据文件

使用你的脚本生成新数据：
```bash
# 生成 11 月 28 日数据
bitcoin_20261128.json
```

**文件名格式**：
- `bitcoin_YYYYMMDD.json`
- `bitcoin_YYYYMMDD_HHMMSS.json`（带时分秒）

#### 步骤 2：更新 chains.json

编辑 `data/chains.json`：

**修改前**：
```json
{
  "chains": [
    {
      "id": "bitcoin",
      "dataFile": "bitcoin_20261127.json"
    }
  ]
}
```

**修改后**：
```json
{
  "chains": [
    {
      "id": "bitcoin",
      "dataFile": "bitcoin_20261128.json"
    }
  ]
}
```

#### 步骤 3：提交推送

```bash
git add data/
git commit -m "Update Bitcoin data to 2026-11-28"
git push
```

#### 步骤 4：等待部署

- GitHub Pages 自动部署（1-2 分钟）
- 刷新页面看到新数据

### 自动化方案（可选）

#### Python 脚本自动更新

创建 `update_chains.py`：
```python
#!/usr/bin/env python3
import json
from datetime import datetime

with open('data/chains.json', 'r') as f:
    config = json.load(f)

today = datetime.now().strftime('%Y%m%d')
for chain in config['chains']:
    if chain['id'] == 'bitcoin':
        chain['dataFile'] = f'bitcoin_{today}.json'

with open('data/chains.json', 'w') as f:
    json.dump(config, f, indent=2)
```

**每天运行**：
```bash
python update_chains.py
git add data/chains.json
git commit -m "Auto update"
git push
```

#### GitHub Actions 自动更新

创建 `.github/workflows/update-data.yml`，完全自动化。

详见：[手动更新指南](docs/MANUAL_UPDATE.md)

---

## 订阅功能配置

### 本地 vs GitHub Pages

| 环境 | 实现方式 | 说明 |
|------|----------|------|
| **本地** | Python 服务器 | 订阅保存到 `data/subscriptions.json` |
| **GitHub Pages** | Formspree | 邮件通知，数据保存 7 天 |

### Formspree 配置步骤

1. **注册**：https://formspree.io
2. **创建表单**：New Form
3. **获取 Form ID**：复制 URL 最后的 ID
4. **修改代码**：`js/subscription.js` 中的 `FORMSPREE_ENDPOINT`
5. **测试**：提交测试，检查邮箱

**免费套餐限制**：
- 每月 50 次提交
- 数据存储 7 天
- 2 个表单

详见：[订阅功能配置指南](docs/SUBSCRIPTION_SETUP.md)

---

## 常见问题

### Q1: 页面空白
- 检查浏览器控制台错误
- 确认文件路径正确
- GitHub Pages 需等待部署完成

### Q2: 统计数据不显示
- 检查数据文件格式
- 确认 `summary` 或 `nodes` 字段存在
- 查看控制台错误信息

### Q3: 订阅功能失败
- **本地**：确保使用 Python 服务器
- **GitHub Pages**：配置 Formspree
- 检查 Form ID 是否正确

### Q4: 404 错误
- 检查 `chains.json` 中的 `dataFile` 是否匹配实际文件名
- 确认文件在 `data/` 目录
- 文件名区分大小写

### Q5: GitHub Pages 不更新
- 清除浏览器缓存（Ctrl+F5）
- 检查 GitHub Actions 是否完成
- 等待 2-3 分钟

### Q6: 如何添加新区块链？
1. 在 `data/chains.json` 添加配置
2. 创建对应的数据文件（如 `solana_20261128.json`）
3. 提交推送

---

## 📚 相关文档

- [GitHub 部署文档](docs/DEPLOY_GITHUB.md)
- [本地部署文档](docs/DEPLOY_LOCAL.md)
- [订阅功能配置](docs/SUBSCRIPTION_SETUP.md)
- [手动更新数据](docs/MANUAL_UPDATE.md)
- [项目交付清单](docs/DELIVERY_CHECKLIST.md)

---

## 🆘 需要帮助？

1. 查看浏览器控制台（F12）
2. 检查相关文档
3. 查看 GitHub Issues
4. 联系项目维护者

---

**最后更新**: 2026-11-27  
**版本**: 1.0.0
