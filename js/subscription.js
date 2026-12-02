/**
 * Subscription.js - 订阅功能
 * 
 * 支持两种部署模式：
 * 1. GitHub 静态部署 - 使用 GitHub Actions 保存到 data/subscriptions.json
 * 2. 本地服务器部署 - 使用 Python API 保存到本地文件
 * 
 * 配置说明：
 * - GitHub 部署：设置 DEPLOY_MODE = 'github'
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
        // 部署模式：'github' 或 'local'
        this.DEPLOY_MODE = 'github';
        
        // GitHub 配置（DEPLOY_MODE = 'github' 时使用）
        this.GITHUB_OWNER = 'KevinGong';
        this.GITHUB_REPO = 'node-eye';
        
        // 本地服务器配置（DEPLOY_MODE = 'local' 时使用）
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
        
        // 获取当前链名称
        const chainName = this.getCurrentChain();
        
        // 更新模态框中的链信息
        const chainSelect = document.getElementById('subscribeChain');
        if (chainSelect && chainName) {
            chainSelect.value = chainName.toLowerCase();
        }
        
        this.modal.style.display = 'block';
        this.message.textContent = '';
        this.message.className = 'form-message';
        
        // 聚焦邮箱输入框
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
        
        // 验证邮箱
        if (!email || !this.isValidEmail(email)) {
            this.showMessage('请输入有效的邮箱地址', 'error');
            return;
        }
        
        // 获取链选择
        const chainSelect = document.getElementById('subscribeChain');
        const chainName = chainSelect ? chainSelect.value : 'bitcoin';
        
        console.log('订阅信息:', { email, chain: chainName, mode: this.DEPLOY_MODE });
        
        try {
            if (this.DEPLOY_MODE === 'github') {
                // GitHub 部署模式：使用 repository_dispatch 触发 Actions
                await this.submitViaGitHubActions(email, chainName);
            } else if (this.DEPLOY_MODE === 'local') {
                // 本地部署模式：使用 Python API
                await this.submitViaLocalAPI(email, chainName);
            } else {
                throw new Error('未知的部署模式：' + this.DEPLOY_MODE);
            }
            
            this.showMessage('✅ 订阅成功！数据更新时将通知您', 'success');
            if (emailInput) emailInput.value = '';
            setTimeout(() => this.closeModal(), 2000);
        } catch (error) {
            console.error('订阅错误:', error);
            this.showMessage(`❌ 订阅失败：${error.message}`, 'error');
        }
    }

    /**
     * GitHub 模式：通过 repository_dispatch 触发 Actions
     * 优点：无需后端服务器，纯静态部署
     * 缺点：需要启用 Workflow 权限，有 1-2 分钟延迟
     */
    async submitViaGitHubActions(email, chain) {
        const webhookUrl = `https://api.github.com/repos/${this.GITHUB_OWNER}/${this.GITHUB_REPO}/dispatches`;
        
        console.log('发送订阅到 GitHub Actions:', webhookUrl);
        
        const response = await fetch(webhookUrl, {
            method: 'POST',
            headers: {
                'Accept': 'application/vnd.github.v3+json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                event_type: 'new-subscription',
                client_payload: {
                    email: email,
                    chain: chain,
                    timestamp: new Date().toISOString()
                }
            })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || '网络请求失败');
        }
        
        console.log('GitHub 订阅提交成功');
        return response;
    }

    /**
     * 本地模式：通过本地服务器 API 提交
     * 优点：实时保存，无需 GitHub API
     * 缺点：需要运行本地服务器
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

// DOM 加载完成后初始化
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.subscriptionManager = new SubscriptionManager();
    });
} else {
    window.subscriptionManager = new SubscriptionManager();
}
