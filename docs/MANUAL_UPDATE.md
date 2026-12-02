# 📝 手动更新数据文件指南

## 🎯 核心思路

**简单直接**：在 `data/chains.json` 中明确指定要加载的数据文件名。

---

## 📊 文件结构

```
data/
├── chains.json              ← 配置文件（需要手动更新）
├── bitcoin_20261127.json    ← 11 月 27 日数据
├── bitcoin_20261128.json    ← 11 月 28 日数据（新的）
├── ethereum.json
└── litecoin.json
```

---

## 🔄 更新步骤

### 步骤 1：生成新数据文件

你的脚本生成新数据：
```bash
# 生成 11 月 28 日的数据
bitcoin_20261128.json
```

### 步骤 2：编辑 chains.json

打开 `data/chains.json`，找到 Bitcoin 配置：

**修改前**：
```json
{
  "chains": [
    {
      "id": "bitcoin",
      "name": "Bitcoin",
      "dataFile": "bitcoin_20261127.json"  ← 旧文件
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
      "name": "Bitcoin",
      "dataFile": "bitcoin_20261128.json"  ← 改为新文件
    }
  ]
}
```

### 步骤 3：保存并提交

```bash
# 添加文件到 git
git add data/bitcoin_20261128.json data/chains.json

# 提交
git commit -m "Update Bitcoin data to 2026-11-28"

# 推送到 GitHub
git push
```

### 步骤 4：等待部署

- GitHub Pages 会自动部署（约 1-2 分钟）
- 刷新页面即可看到新数据

---

## ✅ 完整示例

### 每天的操作流程

```bash
# 1. 生成新数据（你的脚本）
python generate_data.py
# 输出：bitcoin_20261128.json

# 2. 编辑 chains.json
# 用编辑器打开 data/chains.json
# 修改 dataFile: "bitcoin_20261127.json" → "bitcoin_20261128.json"

# 3. 提交
git add data/
git commit -m "Update to 2026-11-28"
git push

# 4. 等待 1-2 分钟，刷新页面
```

---

## 📋 chains.json 完整格式

```json
{
  "chains": [
    {
      "id": "bitcoin",
      "name": "Bitcoin",
      "symbol": "BTC",
      "icon": "₿",
      "color": "#f7931a",
      "dataFile": "bitcoin_20261128.json"
    },
    {
      "id": "ethereum",
      "name": "Ethereum",
      "symbol": "ETH",
      "icon": "Ξ",
      "color": "#627eea",
      "dataFile": "ethereum_20261128.json"
    }
  ],
  "lastUpdate": "2026-11-28T00:00:00+0000"
}
```

---

## ⚠️ 注意事项

### 1. 文件名必须匹配
```json
"dataFile": "bitcoin_20261128.json"  ← 必须和实际文件名完全一致
```

### 2. 保留旧文件
- ❌ 不要删除旧文件（如 `bitcoin_20261127.json`）
- ✅ 保留所有历史数据文件
- ✅ 只修改 `dataFile` 指向新文件

### 3. 文件位置
- ✅ 数据文件必须在 `data/` 目录下
- ✅ 文件名区分大小写

---

## 🤖 自动化脚本（可选）

如果你想简化手动操作，可以用这个 Python 脚本：

### update_chains.py
```python
#!/usr/bin/env python3
"""
自动更新 chains.json 中的 dataFile 字段
使用方法：python update_chains.py bitcoin
"""

import json
import sys
from pathlib import Path

def update_chains(chain_id, new_file):
    chains_file = Path('data/chains.json')
    
    # 读取配置
    with open(chains_file, 'r', encoding='utf-8') as f:
        config = json.load(f)
    
    # 更新指定链的 dataFile
    updated = False
    for chain in config['chains']:
        if chain['id'] == chain_id:
            chain['dataFile'] = new_file
            updated = True
            print(f'✅ Updated {chain_id} to {new_file}')
            break
    
    if not updated:
        print(f'❌ Chain {chain_id} not found')
        return
    
    # 写回文件
    with open(chains_file, 'w', encoding='utf-8') as f:
        json.dump(config, f, indent=2, ensure_ascii=False)
    
    print(f'✅ Saved to {chains_file}')

if __name__ == '__main__':
    if len(sys.argv) != 3:
        print('Usage: python update_chains.py <chain_id> <new_file>')
        print('Example: python update_chains.py bitcoin bitcoin_20261128.json')
        sys.exit(1)
    
    chain_id = sys.argv[1]
    new_file = sys.argv[2]
    update_chains(chain_id, new_file)
```

### 使用方法
```bash
# 更新 Bitcoin
python update_chains.py bitcoin bitcoin_20261128.json

# 更新 Ethereum
python update_chains.py ethereum ethereum_20261128.json

# 然后提交
git add data/
git commit -m "Update data files"
git push
```

---

## ✅ 优点

- ✅ **简单直接** - 只需修改一个字段
- ✅ **无 404 请求** - 直接加载指定文件
- ✅ **100% 可靠** - 不会失败
- ✅ **GitHub Pages 友好** - 纯静态方案
- ✅ **易于调试** - 问题容易定位

---

## 📞 有问题？

如果遇到问题，检查：
1. 文件名是否完全匹配（包括大小写）
2. 文件是否在 `data/` 目录
3. 是否正确提交并推送到 GitHub
4. GitHub Pages 是否部署完成

---

**最后更新**: 2026-11-27
