# Node Eye 部署文档 - GitHub Pages

## 前提条件

- GitHub 账号
- Git 已安装

## 部署步骤

### 1. 创建 GitHub 仓库

1. 登录 GitHub
2. 创建新仓库，例如 `node-eye`
3. 仓库类型选择 Public 或 Private 均可

### 2. 推送代码到 GitHub

```bash
cd node-eye-release

# 初始化 git 仓库
git init

# 添加所有文件
git add .

# 提交
git commit -m "Initial commit: Node Eye blockchain monitoring system"

# 关联远程仓库（替换为你的仓库地址）
git remote add origin https://github.com/YOUR_USERNAME/node-eye.git

# 推送
git push -u origin main
```

### 3. 配置 GitHub Pages

1. 进入仓库页面
2. 点击 **Settings** → **Pages**
3. 在 **Build and deployment** 部分：
   - Source: 选择 `Deploy from a branch`
   - Branch: 选择 `main`，文件夹选择 `/ (root)`
4. 点击 **Save**

### 4. 访问网站

等待几分钟后，GitHub Pages 会部署完成。访问地址：
```
https://YOUR_USERNAME.github.io/node-eye/
```

### 5. 自定义域名（可选）

1. 在 **Settings** → **Pages** → **Custom domain** 中添加你的域名
2. 在你的 DNS 提供商处添加 CNAME 记录

## 注意事项

- GitHub Pages 是静态网站托管，邮件订阅功能需要后端支持
- 如需实现邮件订阅功能，建议部署到支持后端服务的环境
- 数据文件（data/）可以直接修改后推送到 GitHub

## 更新部署

```bash
# 修改代码后
git add .
git commit -m "Update: 描述你的更改"
git push
```

GitHub Pages 会自动重新部署。

## 功能说明

### 已实现功能

✅ 信息统计栏 - 展示区块链名称、节点数量、在线/离线数量、在线比例
✅ 信息检索栏 - 支持选择区块链、根据 host 检索、状态筛选、排序
✅ 信息展示栏 - 表格形式展示，支持分页翻页
✅ 邮件订阅 - 订阅信息写入 data/subscriptions.json 文件
✅ 数据日期栏 - 展示最新数据更新日期
✅ 语言选择 - 中文/英文切换，无乱码
✅ 主题切换 - 浅色/深色两种配色风格

### 配置文件

- `config.json` - 主配置文件（pageSize、defaultLanguage、defaultTheme）
- `data/chains.json` - 区块链配置
- `data/*.json` - 各区块链节点数据
- `locales/zh.json` - 中文语言包
- `locales/en.json` - 英文语言包
