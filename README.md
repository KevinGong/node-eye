# Node Eye - 区块链节点监控系统

一个功能完善的区块链节点监控 Web 应用，支持多区块链类型、实时状态监控、邮件订阅等功能。

## 📋 功能特性

### 1. 信息统计栏
- 展示选定区块链的名称、图标
- 节点总数、在线数量、离线数量统计
- 平均可用率计算
- **支持两种数据格式**：summary 统计 或 自动计算

### 2. 信息检索栏
- 支持选择区块链种类（从配置文件读取）
- 根据 host 信息检索节点
- 根据状态（在线/离线）筛选数据
- 多种排序类型（区块高度、可用率等）

### 3. 信息展示栏
- 表格形式展示节点信息
- 支持分页翻页（首页、上一页、下一页、末页）
- 每页数量可配置（默认 10 条）
- 状态颜色区分（在线绿色、离线红色）

### 4. 邮件订阅（Formspree）
- 弹出式输入框
- 支持输入邮箱和选择区块链类型
- **使用 Formspree 实现**（适用于 GitHub Pages）
- **本地测试**：可使用 Python 服务器（可选）
- 详见：[订阅功能配置指南](docs/SUBSCRIPTION_SETUP.md)

### 5. 更新时间显示
- 展示最新数据更新时间
- 相对时间显示（"刚刚更新"、"5 分钟前"）
- 支持中英文

### 6. 多语言支持
- 中文 / 英文切换
- 语言配置文件分离
- localStorage 持久化
- 无乱码显示

### 7. 主题切换
- 浅色系主题（Light）
- 深色系主题（Dark）
- 配置文件控制默认主题
- localStorage 持久化

## 🚀 快速开始

### 本地部署

#### 方式 1：Python 服务器（功能完整）
```bash
cd node-eye-release
python3 server.py
# 访问 http://localhost:8000
```

**支持功能**：
- ✅ 所有前端功能
- ✅ 订阅保存到本地文件
- ✅ 适合开发测试

#### 方式 2：任意静态服务器
```bash
# Node.js
npx http-server -p 8000

# 或
npm install -g http-server
http-server -p 8000
```

**支持功能**：
- ✅ 所有前端功能
- ⚠️ 订阅功能需配置 Formspree

### GitHub Pages 部署

1. **配置 Formspree**（订阅功能）
   - 访问 https://formspree.io 注册
   - 创建表单获取 Form ID
   - 修改 `js/subscription.js` 中的 Form ID
   - 详见：[订阅功能配置指南](docs/SUBSCRIPTION_SETUP.md)

2. **推送代码到 GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/node-eye.git
   git push -u origin main
   ```

3. **启用 GitHub Pages**
   - 进入仓库 Settings → Pages
   - 选择 Branch: main, Folder: /
   - 点击 Save

4. **等待部署**（1-2 分钟）
   - 访问 `https://username.github.io/node-eye/`

详见：[GitHub 部署文档](docs/DEPLOY_GITHUB.md)

## 📁 项目结构

```
node-eye-release/
├── index.html              # 主页面
├── server.py               # Python 服务器（支持订阅 API）
├── config.json             # 配置文件
├── .gitignore
├── css/
│   └── style.css          # 样式表（支持深浅主题）
├── js/
│   ├── app.js             # 应用逻辑
│   ├── chains.js          # 区块链配置管理
│   ├── i18n.js            # 国际化模块
│   ├── renderer.js        # 页面渲染（支持分页）
│   └── subscription.js    # 订阅功能
├── locales/
│   ├── en.json            # 英文语言包
│   └── zh.json            # 中文语言包
├── data/
│   ├── bitcoin.json       # Bitcoin 节点数据
│   ├── chains.json        # 区块链配置
│   └── subscriptions.json # 订阅数据
└── docs/
    ├── DEPLOY_GITHUB.md   # GitHub 部署文档
    └── DEPLOY_LOCAL.md    # 本地部署文档
```

## ⚙️ 配置说明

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

### 数据文件格式（新）

数据文件支持带时间戳的格式，如 `bitcoin_20261127.json`：

```json
{
  "timestamp": "2026-11-27T03:05:28.968162",
  "stats": {
    "official_github": 18,
    "mempool_space": 0,
    "peer_discovery": 632
  },
  "summary": {
    "total": 650,
    "online": 391,
    "offline": 259,
    "avg_response_time": 2284.77
  },
  "endpoints": {
    "node1.btc.com:50001": {
      "ssl": false,
      "status": "online",
      "host": "node1.btc.com",
      "port": 50001,
      "last_seen": "2026-11-27T03:05:00Z",
      "response_time_ms": 150
    }
  }
}
```

**字段说明**：
- `timestamp` - 数据时间戳（用于显示数据日期）
- `summary.total` - 节点总数
- `summary.online` - 在线节点数
- `summary.offline` - 离线节点数
- `summary.avg_response_time` - 平均响应时间
- `endpoints` - 节点端点数据（对象格式）

### 添加新的区块链类型

1. 在 `data/chains.json` 的 `chains` 数组中添加新配置：
```json
{
  "id": "solana",
  "name": "Solana",
  "symbol": "SOL",
  "icon": "◎",
  "color": "#00ffa3",
  "dataFile": "solana*.json",
  "dataFilePattern": "solana_*.json"
}
```

2. 创建对应的节点数据文件 `data/solana_20261127.json`（带日期时间戳）

3. 系统会自动读取最新时间戳的文件

4. 刷新页面即可看到新数据

## 🎨 自定义

### 修改配色方案

编辑 `css/style.css` 中的 `.light-theme` 和深色主题变量。

### 修改每页显示数量

在 `config.json` 中修改 `pageSize` 值。

### 更改默认语言/主题

在 `config.json` 中修改 `defaultLanguage` 或 `defaultTheme` 值。

## ✅ 验收标准

- [x] 分页功能正常翻页
- [x] 订阅信息写入文件成功
- [x] 中英文切换无乱码
- [x] 支持 GitHub 部署
- [x] 支持本地部署
- [x] 提供配置文件样例
- [x] 提供数据文件样例
- [x] 交付完整源代码
- [x] 支持主流浏览器（Chrome、Edge）
- [x] 提供两种配色风格

## 🛠️ 技术栈

- **前端**: 原生 HTML5、CSS3、JavaScript (ES6+)
- **样式**: 自定义 CSS，支持深浅主题切换
- **国际化**: 自研 i18n 模块
- **数据**: JSON 文件格式
- **后端**: Python HTTP 服务器（支持订阅 API）
- **部署**: 静态网站，支持任意 HTTP 服务器

## 📝 使用说明

### 查看节点信息

1. 在"选择链"下拉框中选择要查看的区块链
2. 信息统计栏自动更新该区块链的统计数据
3. 信息展示栏显示节点列表

### 搜索和筛选

1. 输入节点地址进行模糊搜索
2. 选择状态（在线/离线）进行筛选
3. 选择排序类型进行排序

### 分页浏览

1. 使用"首页"按钮回到第一页
2. 使用"上一页"查看前一页数据
3. 使用"下一页"查看下一页数据
4. 使用"末页"跳转到最后一页

### 订阅通知

1. 点击"📧 订阅"按钮
2. 输入邮箱地址
3. 选择要订阅的区块链类型
4. 点击"Subscribe"提交

### 切换语言/主题

1. 在页面右上角选择语言或主题
2. 页面自动应用新设置
3. 设置会保存到 localStorage

## 📄 许可证

MIT License

## 👥 贡献

欢迎提交 Issue 和 Pull Request！

## 📧 联系方式

如有问题，请提交 Issue。

---

**版本**: 1.0.0  
**更新日期**: 2026-11-27
