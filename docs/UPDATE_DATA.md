# 更新数据文件指南

##  如何添加新数据文件

### 步骤 1：生成新数据文件
```bash
# 你的脚本生成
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

## 🤖 自动化脚本（可选）

### Python 脚本自动更新
```python
#!/usr/bin/env python3
import json
from datetime import datetime

# 读取 chains.json
with open('data/chains.json', 'r') as f:
    config = json.load(f)

# 更新 Bitcoin 数据文件
today = datetime.now().strftime('%Y%m%d')
for chain in config['chains']:
    if chain['id'] == 'bitcoin':
        chain['dataFile'] = f'bitcoin_{today}.json'
        break

# 写回 chains.json
with open('data/chains.json', 'w') as f:
    json.dump(config, f, indent=2)

print(f'Updated to bitcoin_{today}.json')
```

### 使用方法
```bash
# 每天运行一次
python update_chains.py

# 然后提交
git add data/chains.json
git commit -m "Auto update chains.json"
git push
```

---

## 📊 GitHub Actions 自动更新（推荐）

创建 `.github/workflows/update-data.yml`:

```yaml
name: Update Data

on:
  schedule:
    - cron: '0 0 * * *'  # 每天 00:00 UTC
  workflow_dispatch:  # 手动触发

jobs:
  update:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Update chains.json
        run: |
          python update_chains.py
      
      - name: Commit and push
        run: |
          git config --local user.email "action@github.com"
          git config --local user.name "GitHub Action"
          git add data/chains.json
          git commit -m "Auto update chains.json" || echo "No changes"
          git push
```

---

## ⚠️ 注意事项

1. **必须手动或自动更新 chains.json**
   - GitHub Pages 是静态托管，无法自动遍历文件
   - 需要在配置中指定具体文件名

2. **保持向后兼容**
   - 旧文件不要删除（如 `bitcoin_20261127.json`）
   - 新文件添加后更新配置

3. **文件名格式**
   - 推荐：`bitcoin_YYYYMMDD.json`
   - 例如：`bitcoin_20261128.json`

---

## ✅ 完整流程示例

### 每天的操作
```bash
# 1. 生成新数据
python generate_data.py  # 生成 bitcoin_20261128.json

# 2. 更新配置
python update_chains.py  # 更新 chains.json

# 3. 提交
git add data/
git commit -m "Update to 2026-11-28"
git push

# 4. 等待部署（1-2 分钟）
# 5. 刷新页面
```

### 或使用 GitHub Actions
- 每天自动运行
- 自动生成新配置
- 自动提交推送
- 完全自动化

---

## 🎯 为什么需要这样？

**GitHub Pages 限制**：
- ❌ 无法遍历目录（没有文件系统 API）
- ❌ 无法执行后端代码（Python/Node.js）
- ✅ 只能访问静态文件

**解决方案**：
- 在 `chains.json` 中明确指定文件名
- 通过更新配置文件来切换数据文件
- 可用脚本自动化这个过程
