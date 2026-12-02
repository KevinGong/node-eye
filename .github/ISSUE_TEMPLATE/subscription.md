---
name: 📧 节点订阅
description: 订阅区块链节点监控数据更新
title: "📧 订阅：[请填写邮箱]"
labels: ["subscription"]
body:
  - type: markdown
    attributes:
      value: |
        ## 节点订阅表单
        
        填写以下信息以订阅区块链节点监控数据更新。
        
  - type: input
    id: email
    attributes:
      label: 邮箱地址
      description: 用于接收数据更新通知
      placeholder: your@email.com
    validations:
      required: true
      
  - type: dropdown
    id: chain
    attributes:
      label: 订阅的区块链
      description: 选择你想订阅的区块链
      options:
        - Bitcoin (BTC)
        - Ethereum (ETH)
        - Litecoin (LTC)
        - Dogecoin (DOGE)
      default: 0
    validations:
      required: true
      
  - type: markdown
    attributes:
      value: |
        ---
        **提交后会发生什么？**
        
        1. 系统会自动将你的邮箱添加到订阅列表
        2. 订阅数据保存在 `data/subscriptions.json` 文件中
        3. 此 Issue 会自动关闭，并显示订阅结果
        
        感谢订阅！
