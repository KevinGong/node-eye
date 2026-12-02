/**
 * Subscription.js - 订阅功能
 * 
 * 支持两种部署模式：
 * 1. GitHub 部署 - 使用 Cloudflare Workers 代理 GitHub API（安全）
 * 2. 本地部署 - 使用 Python 服务器 API
 * 
 * 配置说明：
 * - GitHub 部署：设置 DEPLOY_MODE = 'cloudflare'
 * - 本地部署：设置 DEPLOY_MODE = 'local'
 */

class SubscriptionManager {
    constructor() {
        this.modal = document.getElementById('subscribeModal');
        this.form = document.getElementById('subscribeForm');
        this.message = document.getElementById('subscribeMessage');
        this.closeBtn = document.getElementById('modalClose');
        this.subscribeBtn = document.getElementById('subscribeBtn');
        
        // ==================== 配置区域 ====================
        // 部署模式：'cloudflare' 或 'local'
        this.DEPLOY_MODE = 'cloudflare';
        
        // Cloudflare Worker URL（GitHub 部署时使用）
        // 部署 Worker 后替换为你的地址
        // 格式：https://xxx.xxx.workers.dev
        this.WORKER_URL = 'https://node-eye-subscription.linyigongguopeng.workers.dev/';
        
        // 本地服务器 API（本地部署时使用）
        this.LOCAL_API_URL = '/api/subscribe';
        // ================================================
        
        this.init();
    }

    init() {
        // 绑定关闭按钮
        if (this.closeBtn) {
            this.closeBtn.addEventListener('click', () => this.closeModal());
        }
        
        // 绑定表单提交
        if (this.form) {
            this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        }
        
        // 点击模态框外部关闭
        if (this.modal) {
            this.modal.addEventListener('click', (e) => {
                if (e.target === this.modal) {
                    this.closeModal();
                }
            });
        }
        
        // 绑定订阅按钮
        if (this.subscribeBtn) {
            this.subscribeBtn.addEventListener('click', () => this.openModal());
        }
        
        console.log('SubscriptionManager initialized, mode:', this.DEPLOY_MODE);
    }

    openModal() {
        if (!this.modal) return;
        
        const chainName = this.getCurrentChain();
        const chainSelect = document.getElementById('subscribeChain');
        if (chainSelect && chainName) {
            chainSelect.value = chainName.toLowerCase();
        }
        
        this.modal.style.display = 'block';
        this.message.textContent = '';
        this.message.className = 'form-message';
        
        const emailInput = document.getElementById('subscribeEmail');
        if (emailInput) {
            emailInput.value = '';
            emailInput.focus();
        }
    }

    closeModal() {
        if (this.modal) {
            this.modal.style.display = 'none';
            this.message.textContent = '';
        }
    }

    getCurrentChain() {
        if (window.app && window.app.currentChain) {
            return window.app.currentChain.name;
        }
        if (window.app && window.app.chainsManager && window.app.chainsManager.currentChain) {
            return window.app.chainsManager.currentChain.name;
        }
        return 'Bitcoin';
    }

    async handleSubmit(e) {
        e.preventDefault();
        
        const emailInput = document.getElementById('subscribeEmail');
        const email = emailInput ? emailInput.value.trim() : '';
        
        console.log('订阅提交:', email);
        
        if (!email || !this.isValidEmail(email)) {
            this.showMessage('请输入有效的邮箱地址', 'error');
            return;
        }
        
        const chainSelect = document.getElementById('subscribeChain');
        const chainName = chainSelect ? chainSelect.value : 'bitcoin';
        
        console.log('订阅信息:', { email, chain: chainName, mode: this.DEPLOY_MODE });
        
        try {
            if (this.DEPLOY_MODE === 'cloudflare') {
                await this.submitViaWorker(email, chainName);
            } else if (this.DEPLOY_MODE === 'local') {
                await this.submitViaLocalAPI(email, chainName);
            } else {
                throw new Error('未知的部署模式：' + this.DEPLOY_MODE);
            }
            
            this.showMessage('✅ 订阅成功！', 'success');
            if (emailInput) emailInput.value = '';
            setTimeout(() => this.closeModal(), 2000);
        } catch (error) {
            console.error('订阅错误:', error);
            this.showMessage(`❌ 订阅失败：${error.message}`, 'error');
        }
    }

    /**
     * Cloudflare 模式：通过 Worker 代理 GitHub API
     * Token 存储在 Cloudflare 服务器端，安全
     */
    async submitViaWorker(email, chain) {
        if (this.WORKER_URL === 'https://YOUR_WORKER_URL.workers.dev') {
            throw new Error('请先配置 Cloudflare Worker URL！\n\n部署步骤：\n1. 访问 https://dash.cloudflare.com\n2. Workers & Pages → Create Worker\n3. 复制 cloudflare-worker/worker.js 代码\n4. 配置环境变量\n5. 复制 Worker URL 到 js/subscription.js');
        }
        
        console.log('发送订阅到 Worker:', this.WORKER_URL);
        
        const response = await fetch(this.WORKER_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: email,
                chain: chain,
                timestamp: new Date().toISOString()
            })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || '提交失败');
        }
        
        console.log('订阅提交成功');
        return response;
    }

    /**
     * 本地模式：通过 Python 服务器 API 提交
     */
    async submitViaLocalAPI(email, chain) {
        console.log('发送订阅到本地 API:', this.LOCAL_API_URL);
        
        const response = await fetch(this.LOCAL_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: email,
                chain: chain,
                timestamp: new Date().toISOString()
            })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || '提交失败');
        }
        
        const result = await response.json();
        console.log('本地订阅提交成功:', result);
        return result;
    }

    isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    showMessage(text, type) {
        if (this.message) {
            this.message.textContent = text;
            this.message.className = `form-message ${type}`;
        }
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.subscriptionManager = new SubscriptionManager();
    });
} else {
    window.subscriptionManager = new SubscriptionManager();
}
