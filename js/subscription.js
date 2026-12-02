/**
 * Subscription.js - 订阅功能
 * 使用 Formspree 实现邮件订阅（适用于 GitHub Pages）
 * 
 * 配置说明：
 * 1. 访问 https://formspree.io 注册免费账号
 * 2. 创建新表单，获取 Form ID
 * 3. 修改下方 FORMSPREE_ENDPOINT 为你的 Form ID
 */

class SubscriptionManager {
    constructor() {
        this.modal = document.getElementById('subscribeModal');
        this.form = document.getElementById('subscribeForm');
        this.message = document.getElementById('subscribeMessage');
        this.closeBtn = document.getElementById('modalClose');
        this.subscribeBtn = document.getElementById('subscribeBtn');
        
        // ⚠️ 替换为你的 Formspree Form ID
        // 获取方式：https://formspree.io → Create Form → 复制 Form ID
        this.FORMSPREE_ENDPOINT = 'https://formspree.io/f/YOUR_FORM_ID';
        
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
        // 尝试从 window.app 获取
        if (window.app && window.app.currentChain) {
            return window.app.currentChain.name;
        }
        
        // 尝试从 chainsManager 获取
        if (window.app && window.app.chainsManager && window.app.chainsManager.currentChain) {
            return window.app.chainsManager.currentChain.name;
        }
        
        // 默认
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
        const chainName = chainSelect ? chainSelect.options[chainSelect.selectedIndex].text : 'Bitcoin';
        
        console.log('订阅信息:', { email, chain: chainName });
        
        try {
            // 发送到 Formspree
            const response = await fetch(this.FORMSPREE_ENDPOINT, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    email: email,
                    chain: chainName,
                    _subject: `New Subscription: ${chainName}`  // 邮件主题
                })
            });
            
            if (response.ok) {
                const result = await response.json();
                console.log('Formspree 响应:', result);
                this.showMessage('✅ 订阅成功！数据更新时将通知您', 'success');
                if (emailInput) emailInput.value = '';
                setTimeout(() => this.closeModal(), 2000);
            } else {
                const error = await response.json();
                throw new Error(error.errors ? error.errors[0].message : '提交失败');
            }
        } catch (error) {
            console.error('订阅错误:', error);
            this.showMessage(`❌ 订阅失败：${error.message}`, 'error');
        }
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
