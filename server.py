#!/usr/bin/env python3
"""
Node Eye - Local Server
支持订阅功能的本地 HTTP 服务器

用法:
    python3 server.py [--port 8000]

功能:
    - 静态文件服务
    - 订阅 API: POST /api/subscribe
    - 订阅数据保存到 data/subscriptions.json
"""

import http.server
import socketserver
import json
import os
from datetime import datetime
from urllib.parse import urlparse

PORT = 8000
DATA_DIR = 'data'
SUBSCRIPTIONS_FILE = os.path.join(DATA_DIR, 'subscriptions.json')

class NodeEyeHandler(http.server.SimpleHTTPRequestHandler):
    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
    
    def do_POST(self):
        parsed_path = urlparse(self.path)
        if parsed_path.path == '/api/subscribe':
            self.handle_subscribe()
        else:
            self.send_error(404, 'Not Found')
    
    def handle_subscribe(self):
        try:
            content_length = int(self.headers.get('Content-Length', 0))
            body = self.rfile.read(content_length).decode('utf-8')
            data = json.loads(body)
            
            email = data.get('email', '').strip()
            chain = data.get('chain', 'bitcoin')
            timestamp = data.get('timestamp', datetime.utcnow().isoformat() + 'Z')
            
            if not email or '@' not in email:
                self.send_json_response(400, {'success': False, 'error': '无效的邮箱地址'})
                return
            
            result = self.save_subscription(email, chain, timestamp)
            
            if result['success']:
                print(f"✅ 新订阅：{email} ({chain})")
            else:
                print(f"⚠️  订阅：{result.get('message', '')}")
            
            self.send_json_response(200, result)
            
        except json.JSONDecodeError:
            self.send_json_response(400, {'success': False, 'error': '无效的 JSON 格式'})
        except Exception as e:
            print(f"❌ 订阅错误：{e}")
            self.send_json_response(500, {'success': False, 'error': str(e)})
    
    def save_subscription(self, email, chain, timestamp):
        try:
            os.makedirs(DATA_DIR, exist_ok=True)
            
            subscriptions = {'subscriptions': []}
            if os.path.exists(SUBSCRIPTIONS_FILE):
                with open(SUBSCRIPTIONS_FILE, 'r', encoding='utf-8') as f:
                    try:
                        subscriptions = json.load(f)
                    except:
                        subscriptions = {'subscriptions': []}
            
            for sub in subscriptions['subscriptions']:
                if sub.get('email') == email:
                    return {'success': True, 'message': '该邮箱已订阅', 'email': email}
            
            subscriptions['subscriptions'].append({
                'email': email,
                'chain': chain,
                'subscribed_at': timestamp
            })
            
            with open(SUBSCRIPTIONS_FILE, 'w', encoding='utf-8') as f:
                json.dump(subscriptions, f, indent=2, ensure_ascii=False)
            
            return {'success': True, 'message': '订阅成功', 'email': email, 'chain': chain}
            
        except Exception as e:
            return {'success': False, 'error': str(e)}
    
    def send_json_response(self, status_code, data):
        self.send_response(status_code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        response = json.dumps(data, ensure_ascii=False).encode('utf-8')
        self.wfile.write(response)
    
    def log_message(self, format, *args):
        print(f"[{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}] {args[0]}")

def main():
    import argparse
    parser = argparse.ArgumentParser(description='Node Eye Local Server')
    parser.add_argument('--port', type=int, default=PORT, help=f'端口号 (默认：{PORT})')
    parser.add_argument('--dir', type=str, default='.', help='静态文件目录 (默认：.)')
    args = parser.parse_args()
    
    if args.dir != '.':
        os.chdir(args.dir)
    
    with socketserver.TCPServer(("", args.port), NodeEyeHandler) as httpd:
        print(f"\n👁️  Node Eye Server running at http://localhost:{args.port}")
        print(f"📁 Serving files from: {os.getcwd()}")
        print(f"📧 Subscribe API: POST http://localhost:{args.port}/api/subscribe")
        print(f"\n按 Ctrl+C 停止服务器\n")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n👋 服务器已停止")

if __name__ == '__main__':
    main()
