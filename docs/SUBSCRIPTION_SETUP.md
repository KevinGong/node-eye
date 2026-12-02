# 📧 订阅功能配置指南（Formspree）

## 🎯 功能说明

订阅功能使用 **Formspree** 第三方服务实现，适用于 GitHub Pages 纯静态网站。

---

## ⚙️ 配置步骤

### 步骤 1：注册 Formspree 账号

1. 访问 https://formspree.io
2. 点击 **Get Started** 注册免费账号
3. 验证邮箱

### 步骤 2：创建表单

1. 登录后点击 **New Form**
2. 填写表单名称（如：Node Eye Subscriptions）
3. 选择接收通知的邮箱
4. 点击 **Create Form**

### 步骤 3：获取 Form ID

1. 创建成功后，会看到 Form URL：
   ```
   https://formspree.io/f/xyzaabcd
   ```
2. 复制最后的 Form ID：`xyzaabcd`

### 步骤 4：修改代码

打开 `js/subscription.js`，找到这行：

```javascript
this.FORMSPREE_ENDPOINT = 'https://formspree.io/f/YOUR_FORM_ID';
```

修改为你的 Form ID：

```javascript
this.FORMSPREE_ENDPOINT = 'https://formspree.io/f/xyzaabcd';
```

### 步骤 5：测试

1. 打开页面
2. 点击"订阅"按钮
3. 输入邮箱
4. 提交
5. 检查 Formspree 后台是否收到数据
6. 检查邮箱是否收到确认邮件

---

## 📊 Formspree 免费套餐限制

| 项目 | 限制 |
|------|------|
| 每月提交次数 | 50 次 |
| 每月邮件通知 | 50 封 |
| 数据存储 | 7 天 |
| 表单数量 | 2 个 |

**适合场景**：
- ✅ 小型项目
- ✅ 个人网站
- ✅ 低频订阅

**如果超出限制**：
- 升级到付费套餐（$12/月，500 次/月）
- 或使用多个 Formspree 账号

---

## 🚀 本地使用

### 方式 1：使用 Python 服务器（推荐）

```bash
cd node-eye-release
python3 server.py
# 访问 http://localhost:8000
```

### 方式 2：使用任意静态服务器

```bash
# Node.js
npx http-server -p 8000

# 或
npm install -g http-server
http-server -p 8000
```

### 方式 3：直接打开（不推荐）

直接双击 `index.html` 可能因 CORS 限制无法使用订阅功能。

---

## 🌐 GitHub Pages 部署

### 步骤 1：配置 Formspree

在本地完成上述配置步骤 1-4。

### 步骤 2：提交代码

```bash
git add .
git commit -m "Configure Formspree subscription"
git push
```

### 步骤 3：启用 GitHub Pages

1. 进入 GitHub 仓库 Settings
2. 找到 Pages 设置
3. 选择 Branch: main, Folder: /
4. 点击 Save

### 步骤 4：等待部署

- GitHub 自动部署（约 1-2 分钟）
- 访问 `https://username.github.io/repo/`

### 步骤 5：测试订阅功能

1. 打开 GitHub Pages 网址
2. 点击订阅按钮
3. 输入邮箱提交
4. 检查 Formspree 后台

---

## 📋 订阅数据流程

```
用户填写邮箱
    ↓
点击提交
    ↓
JavaScript 发送到 Formspree API
    ↓
Formspree 验证并保存
    ↓
Formspree 发送邮件通知给你
    ↓
（可选）自动回复确认邮件给用户
```

---

## ⚠️ 注意事项

### 1. Form ID 不要泄露

虽然 Formspree 有防滥用机制，但建议：
- ✅ 不要公开 Form ID
- ✅ 在生产环境使用
- ✅ 监控提交记录

### 2. 首次使用需要确认

- Formspree 会发送确认邮件到订阅者邮箱
- 订阅者需要点击确认链接
- 之后才能收到通知

### 3. 测试限制

- 本地测试计入每月 50 次限额
- 建议开发时使用测试邮箱
- 生产环境再启用

### 4. CORS 配置

Formspree 默认支持跨域，如果遇到 CORS 错误：
1. 检查 Form ID 是否正确
2. 检查 Content-Type 头
3. 联系 Formspree 支持

---

## 🔧 高级配置（可选）

### 自定义邮件主题

```javascript
body: JSON.stringify({
    email: email,
    chain: chainName,
    _subject: `新订阅：${chainName} - ${email}`
})
```

### 添加重定向页面

```javascript
// 订阅成功后跳转到感谢页面
if (response.ok) {
    window.location.href = '/thank-you.html';
}
```

### 使用 AJAX 模式

已实现（当前代码使用 AJAX，不跳转页面）。

---

## 🆚 本地 vs GitHub Pages

| 功能 | 本地 Python | GitHub Pages + Formspree |
|------|-----------|-------------------------|
| 订阅 API | ✅ Python 实现 | ❌ 不可用 |
| 保存文件 | ✅ 保存到 JSON | ❌ 不可用 |
| 邮件通知 | ❌ 需额外配置 | ✅ Formspree 自动发送 |
| 数据存储 | ✅ 本地文件 | ⚠️ 7 天（免费版） |
| 部署难度 | ⚠️ 需要服务器 | ✅ 纯静态 |

**推荐**：
- 本地测试：使用 Python 服务器（如果有后端需求）
- 生产环境：使用 Formspree（GitHub Pages）

---

## 📞 遇到问题？

### 提交失败
- 检查 Form ID 是否正确
- 检查网络连接
- 查看浏览器控制台错误

### 收到垃圾邮件
- Formspree 有防滥用机制
- 启用邮箱确认
- 联系 Formspree 支持

### 超出限额
- 等待下月重置
- 升级到付费套餐
- 使用多个 Formspree 账号

---

## 🔗 相关资源

- Formspree 官网：https://formspree.io
- Formspree 文档：https://help.formspree.io
- Formspree 定价：https://formspree.io/pricing

---

**最后更新**: 2026-11-27
