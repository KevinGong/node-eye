# Node Eye 部署文档 - 本地部署

## 前提条件

- Python 3.6+ 或 Node.js (v14 或更高版本)
- 现代浏览器 (Chrome、Edge)

## 方法一：使用 Python 服务器（推荐）

### 1. 启动服务器

```bash
cd node-eye-release

# 启动服务器（默认端口 8000）
python server.py

# 或指定端口
python server.py 8080
```

### 2. 访问网站

打开浏览器访问：
```
http://localhost:8000
```

### 3. 邮件订阅功能

Python 服务器支持邮件订阅功能，订阅数据会保存到 `data/subscriptions.json` 文件。

## 方法二：使用 Node.js 的 http-server

### 1. 安装 http-server

```bash
npm install -g http-server
```

### 2. 启动服务器

```bash
cd node-eye-release
http-server -p 8080
```

### 3. 访问网站

```
http://localhost:8080
```

**注意**: 此方法不支持邮件订阅功能（仅静态文件服务）。

## 方法三：使用 VS Code Live Server

1. 安装 VS Code
2. 安装 **Live Server** 扩展
3. 打开 `node-eye-release` 文件夹
4. 右键点击 `index.html`，选择 **Open with Live Server**

**注意**: 此方法不支持邮件订阅功能。

## 文件结构说明

```
node-eye-release/
├── index.html              # 主页面
├── server.py               # Python 服务器（支持订阅 API）
├── config.json             # 配置文件
├── css/
│   └── style.css          # 样式文件（支持深浅主题）
├── js/
│   ├── app.js             # 主应用逻辑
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

## 配置说明

### config.json

```json
{
  "pageSize": 10,            # 每页显示节点数量
  "defaultLanguage": "zh",   # 默认语言 (zh/en)
  "defaultTheme": "light",   # 默认主题 (light/dark)
  "dataPath": "data/",       # 数据文件路径
  "subscriptionFile": "data/subscriptions.json"
}
```

### 添加新的区块链类型

1. 在 `data/chains.json` 的 `chains` 数组中添加新配置：
```json
{
  "id": "newchain",
  "name": "New Chain",
  "symbol": "NEW",
  "icon": "🔷",
  "color": "#123456",
  "dataFile": "newchain.json"
}
```

2. 创建对应的节点数据文件 `data/newchain.json`

3. 刷新页面即可看到新区块链

## 常见问题

### Q: 页面显示空白
A: 检查是否正确启动了服务器，直接打开 HTML 文件可能无法加载配置和数据。

### Q: 数据无法加载
A: 检查浏览器控制台是否有错误信息，确保服务器已启动。

### Q: 邮件订阅功能无法使用
A: 确保使用 Python 服务器 (`python server.py`)，其他方法仅支持静态文件服务。

### Q: 如何修改每页显示数量
A: 编辑 `config.json`，修改 `pageSize` 值。

### Q: 如何更改默认语言/主题
A: 编辑 `config.json`，修改 `defaultLanguage` 或 `defaultTheme` 值。

## 开发调试

1. 打开浏览器开发者工具（F12）
2. 查看 Console 中的错误信息
3. 在 Network 中检查文件加载状态
4. 查看 `data/subscriptions.json` 确认订阅数据

## 停止服务器

按 `Ctrl+C` 停止服务器。
