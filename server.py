#!/usr/bin/env python3
"""
简单的 HTTP 服务器，支持订阅保存功能
使用方法：
    python server.py [端口]
    
默认端口：8000
"""

import http.server
import socketserver
import json
import csv
from pathlib import Path
from datetime import datetime, timezone

PORT = 8000 if len(__import__('sys').argv) < 2 else int(__import__('sys').argv[1])

class SubscriptionHandler(http.server.SimpleHTTPRequestHandler):
    """HTTP 处理器，支持 POST 订阅"""
    
    def do_POST(self):
        """处理 POST 请求"""
        if self.path == '/api/subscribe':
            content_length = int(self.headers.get('Content-Length', 0))
            post_data = self.rfile.read(content_length)
            
            try:
                data = json.loads(post_data.decode('utf-8'))
                email = data.get('email', '')
                chain = data.get('chain', 'Unknown')
                timestamp = data.get('timestamp', datetime.now(timezone.utc).isoformat())
                
                # 保存到 subscribers.csv
                self.save_subscription(email, chain, timestamp)
                
                # 返回成功响应
                self.send_response(200)
                self.send_header('Content-type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(json.dumps({'status': 'success'}).encode())
                
                print(f"✅ 新订阅：{email} - {chain} - {timestamp}")
                
            except Exception as e:
                print(f"❌ 订阅失败：{e}")
                self.send_response(500)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({'status': 'error', 'message': str(e)}).encode())
        else:
            self.send_response(404)
            self.end_headers()
    
    def do_OPTIONS(self):
        """处理 CORS 预检请求"""
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
    
    def save_subscription(self, email, chain, timestamp):
        """保存订阅到 JSON 文件"""
        data_dir = Path(__file__).parent / 'data'
        data_dir.mkdir(parents=True, exist_ok=True)
        
        subscriptions_file = data_dir / 'subscriptions.json'
        
        # 读取现有订阅
        subscriptions = {'subscriptions': []}
        if subscriptions_file.exists():
            try:
                with open(subscriptions_file, 'r', encoding='utf-8') as f:
                    subscriptions = json.load(f)
            except:
                subscriptions = {'subscriptions': []}
        
        # 添加新订阅
        subscriptions['subscriptions'].append({
            'email': email,
            'chain': chain,
            'timestamp': timestamp
        })
        
        # 写回文件
        with open(subscriptions_file, 'w', encoding='utf-8') as f:
            json.dump(subscriptions, f, indent=2, ensure_ascii=False)
        
        print(f"📝 已保存到 {subscriptions_file}")

# 启动服务器
if __name__ == '__main__':
    with socketserver.TCPServer(("", PORT), SubscriptionHandler) as httpd:
        print(f"🚀 服务器启动成功！")
        print(f"📍 访问地址：http://localhost:{PORT}")
        print(f"📧 订阅 API：http://localhost:{PORT}/api/subscribe")
        print(f"📁 订阅数据：data/subscribers.csv")
        print(f"按 Ctrl+C 停止服务器")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n👋 服务器已停止")
