# 更新数据

##  如何添加新数据文件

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
