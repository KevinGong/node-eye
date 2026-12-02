# Node Eye - GitHub 部署指南

> 纯静态部署 · 订阅功能通过 Issue 表单保存到 data/subscriptions.json  
> 版本：1.1.0  
> 更新日期：2026-12-02

---

## 📋 部署前准备

### 系统要求

- GitHub 账号
- Git 命令行工具（可选）

### 订阅功能说明

订阅功能使用 **GitHub Issue 表单** 实现，无需认证：

1. 用户在前端填写邮箱和区块链
2. 自动打开 GitHub Issue 表单页面（预填充数据）
3. 用户点击提交 Issue
4. GitHub Actions 自动处理并保存到 `data/subscriptions.json`
5. Issue 自动关闭并显示订阅结果

**优点：**
- ✅ 无需认证，任何用户都可以提交
- ✅ 数据直接保存到仓库文件
- ✅ 有提交记录和审核流程
- ✅ 完全免费

---

## 🚀 部署步骤

### 步骤 1: 配置订阅模式

编辑 `js/subscription.js`，设置部署模式为 `github`：

```javascript
// 第 22 行
this.DEPLOY_MODE = 'github';

// 第 25-26 行（替换为你的 GitHub 信息）
this.GITHUB_OWNER = 'KevinGong';
this.GITHUB_REPO = 'node-eye';
```

### 步骤 2: 启用 GitHub Issues

1. 进入仓库 **Settings**
2. 找到 **Features** 部分
3. 勾选 **Issues**
4. 点击 **Save**

### 步骤 3: 推送代码到 GitHub

```bash
# 进入项目目录
cd node-eye

# 初始化 Git（如果还没有）
git init

# 添加所有文件
git add .

# 提交
git commit -m "Deploy Node Eye with subscription feature"

# 关联远程仓库（替换为你的仓库地址）
git remote add origin https://github.com/KevinGong/node-eye.git

# 推送到 main 分支
git branch -M main
git push -u origin main
```

### 步骤 4: 启用 GitHub Pages

1. 进入仓库 **Settings** → **Pages**
2. **Build and deployment** 部分：
   - Source: Deploy from a branch
   - Branch: 选择 `main`
   - Folder: `/ (root)`
3. 点击 **Save**
4. 等待 1-2 分钟

部署完成后，访问：
```
https://KevinGong.github.io/node-eye/
```

### 步骤 5: 启用 Workflow 权限（重要！）

⚠️ **此步骤必须完成，否则订阅功能无法工作！**

1. 进入仓库 **Settings** → **Actions** → **General**
2. 找到 **Workflow permissions**
3. 选择 **Read and write permissions**
4. 勾选 **Allow GitHub Actions to create and approve pull requests**
5. 点击 **Save**

### 步骤 6: 启用 Actions

1. 进入仓库 **Actions** 标签页
2. 如果看到提示 "I understand my workflows, go ahead and enable them"
3. 点击 **Enable workflows**

---

## ✅ 验证部署

### 1. 检查网站是否可访问

访问 GitHub Pages 地址，确认页面正常加载。

### 2. 测试订阅功能

1. 访问 `https://KevinGong.github.io/node-eye/`
2. 点击右上角 **📧 订阅** 按钮
3. 输入测试邮箱（如：test@example.com）
4. 选择区块链（如：Bitcoin）
5. 点击 **订阅** 按钮
6. 会弹出一个新窗口，打开 GitHub Issue 表单页面
7. 确认信息后点击 **Submit new issue**
8. Issue 提交成功后会自动关闭，并显示订阅结果评论

### 3. 检查 Actions 运行

1. 进入仓库 **Actions** 标签页
2. 查看 "Process Subscription Issue" Workflow 是否运行
3. 点击最近的运行记录，查看日志

### 4. 检查订阅文件

1. 进入仓库文件列表
2. 查看 `data/subscriptions.json` 文件
3. 应该能看到新添加的订阅记录：

```json
{
  "subscriptions": [
    {
      "email": "test@example.com",
      "chain": "bitcoin",
      "subscribed_at": "2026-12-02T07:15:00Z"
    }
  ]
}
```

---

## 🔧 故障排除

### 问题 1: 点击订阅后没有打开新窗口

**可能原因：** 浏览器阻止了弹出窗口

**解决方法：**
1. 检查浏览器地址栏是否有弹出窗口被阻止的提示
2. 允许该网站的弹出窗口
3. 或者检查浏览器设置，添加例外

### 问题 2: Issue 表单页面显示 404

**可能原因：**
1. Issues 功能未启用
2. Issue 模板文件不存在

**解决方法：**
1. 确认步骤 2 已启用 Issues
2. 确认 `.github/ISSUE_TEMPLATE/subscription.md` 文件已推送
3. 检查文件路径是否正确

### 问题 3: Workflow 没有触发

**症状：** 提交 Issue 后，Actions 页面没有新的运行记录

**解决方法：**
1. 确认 `.github/workflows/process-subscription-issue.yml` 文件存在且已推送
2. 进入 **Actions** 标签页，确认 Workflow 已启用
3. 检查 Issue 标题是否包含 "📧 订阅" 或 "订阅"（Workflow 的条件）

### 问题 4: Workflow 运行失败

**症状：** Actions 显示红色 ❌

**解决方法：**

1. 点击失败的运行记录
2. 查看日志中的错误信息
3. 确认步骤 5 的 Workflow 权限已启用（Read and write permissions）
4. 确认 `data/` 目录存在

**常见错误：**

| 错误信息 | 解决方法 |
|---------|---------|
| `Error: Input required and not supplied: token` | 启用 Workflow 权限 |
| `fatal: could not read Username` | 检查 GITHUB_TOKEN 配置 |
| `Permission denied` | 启用 Read and write permissions |

### 问题 5: 订阅文件没有更新

**症状：** Workflow 运行成功，但 `data/subscriptions.json` 没有变化

**解决方法：**

1. 检查 Workflow 日志，确认保存步骤执行成功
2. 确认 `data/` 目录在仓库根目录
3. 检查 Commit 历史，查看是否有新的提交

### 问题 6: GitHub Pages 显示旧版本

**解决方法：**

```bash
# 强制触发重新部署
git commit --allow-empty -m "Trigger redeploy"
git push
```

或：

1. 进入 **Settings** → **Pages**
2. 临时切换分支到 `none`
3. 保存后再切换回 `main`

---

## 📊 查看订阅数据

### 方法 1: GitHub 文件浏览

访问：
```
https://github.com/KevinGong/node-eye/blob/main/data/subscriptions.json
```

### 方法 2: 直接下载原始文件

访问：
```
https://raw.githubusercontent.com/KevinGong/node-eye/main/data/subscriptions.json
```

### 方法 3: GitHub API

```bash
curl -H "Authorization: token YOUR_TOKEN" \
  https://api.github.com/repos/KevinGong/node-eye/contents/data/subscriptions.json
```

---

## 🔐 安全说明

### 当前实现

- ✅ 无需暴露 Personal Access Token
- ✅ 使用 GitHub Issue 表单（原生功能）
- ✅ 订阅数据公开存储在仓库中
- ✅ 有 Issue 记录和审核流程

### 注意事项

1. **订阅数据公开**：`data/subscriptions.json` 是公开的，任何人都可以查看
2. **邮箱隐私**：如果介意邮箱公开，建议添加邮箱加密或哈希处理
3. **Issue 滥用防护**：可以启用 Issue 审核或限制提交频率

### 可选增强

如需更高安全性：

1. 启用 Issue 审核（Settings → Issues → Allow only contributors to create issues）
2. 添加邮箱哈希处理（在 Workflow 中处理）
3. 设置 rate limiting（使用 GitHub API）

---

## 📝 订阅数据格式

### 文件位置

`data/subscriptions.json`

### 数据结构

```json
{
  "subscriptions": [
    {
      "email": "user@example.com",
      "chain": "bitcoin",
      "subscribed_at": "2026-12-02T07:15:00Z"
    },
    {
      "email": "another@example.com",
      "chain": "ethereum",
      "subscribed_at": "2026-12-02T08:30:00Z"
    }
  ]
}
```

### 字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| `email` | string | 订阅者邮箱 |
| `chain` | string | 订阅的区块链 ID |
| `subscribed_at` | string | 订阅时间（ISO 8601） |

---

## 🎯 后续步骤

### 添加区块链

编辑 `data/chains.json`，在 `chains` 数组中添加：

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

### 更新节点数据

替换 `data/bitcoin_*.json` 文件为你的实际节点数据。

---

## 📞 支持

- 项目文档：`README.md`
- 本地部署文档：`docs/本地部署文档.md`
- GitHub Issues: https://github.com/KevinGong/node-eye/issues

---

**版本：** 1.1.0  
**更新日期：** 2026-12-02
