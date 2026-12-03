# 更新数据
```
数据配置文件 `data/chains.json`，可配置链的类型及链的数据文件。
```
## 添加新链

编辑 `data/chains.json`，在 `chains` 数组中添加：

```json
{
  "id": "solana",
  "name": "Solana",
  "symbol": "SOL",
  "icon": "◎",
  "color": "#00ffa3",
  "dataFile": "solana_20261202.json"  ← data目录下的数据文件名称
}
```

创建对应数据文件 `data/solana_20261202.json`。
##  更新数据文件

### 步骤 1：生成新数据文件
```bash
# 数据文件
bitcoin_20261128.json
```

### 步骤 2：更新 chains.json
编辑 `data/chains.json`，修改 `dataFile` 字段：

```json
{
  "chains": [
    {
      "id": "bitcoin",
      "name": "Bitcoin",
      "dataFile": "bitcoin_20261128.json"  ← 改为新文件名
    }
  ]
}
```

### 步骤 3：提交到 GitHub
```bash
git add data/bitcoin_20261128.json data/chains.json
git commit -m "Update Bitcoin data to 2026-11-28"
git push
```

### 步骤 4：等待 GitHub Pages 部署
- GitHub 会自动部署（约 1-2 分钟）
- 刷新页面即可看到新数据

---

## ⚠️ 注意事项

**必须手动或自动更新 chains.json**
   - GitHub Pages 是静态托管，无法自动遍历文件
   - 需要在配置中指定具体文件名
**GitHub Pages 限制**：
- ❌ 无法遍历目录（没有文件系统 API）
- ❌ 无法执行后端代码（Python/Node.js）
- ✅ 只能访问静态文件
