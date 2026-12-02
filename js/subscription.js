/**
 *
 * Subscription.js - 订阅功能  
 * 通过 Cloudflare Worker 提交订阅  
 */  
  
class SubscriptionManager {  
    constructor() {  
        this.modal = document.getElementById('subscribeModal');  
        this.form = document.getElementById('subscribeForm');  
        this.message = document.getElementById('subscribeMessage');  
        this.closeBtn = document.getElementById('modalClose');  
        this.subscribeBtn = document.getElementById('subscribeBtn');  
          
        // ✅ 你的 Worker URL  
        this.WORKER_URL = 'https://node-eye-subscription.linyigongguopeng.workers.dev';  
          
        this.init();  
    }  
  
    init() {  
        if (this.closeBtn) this.closeBtn.addEventListener('click', () => this.closeModal());  
        if (this.form) this.form.addEventListener('submit', (e) => this.handleSubmit(e));  
        if (this.modal) {  
            this.modal.addEventListener('click', (e) => {  
                if (e.target === this.modal) this.closeModal();  
            });  
        }  
        if (this.subscribeBtn) this.subscribeBtn.addEventListener('click', () => this.openModal());  
    }  
  
    openModal() {  
        if (!this.modal) return;  
        const chainSelect = document.getElementById('subscribeChain');  
        if (chainSelect) chainSelect.value = this.getCurrentChain().toLowerCase();  
        this.modal.style.display = 'block';  
        this.message.textContent = '';  
        this.message.className = 'form-message';  
        const el = document.getElementById('subscribeEmail');  
        if (el) { el.value = ''; el.focus(); }  
    }  
  
    closeModal() { if (this.modal) this.modal.style.display = 'none'; }  
  
    getCurrentChain() {  
        if (window.app && window.app.currentChain) return window.app.currentChain.name;  
        if (window.app && window.app.chainsManager && window.app.chainsManager.currentChain) return window.app.chainsManager.currentChain.name;  
        return 'Bitcoin';  
    }  
  
    async handleSubmit(e) {  
        e.preventDefault();  
        const email = document.getElementById('subscribeEmail').value.trim();  
        if (!email || !email.includes('@')) {  
            this.showMessage('请输入有效的邮箱地址', 'error');  
            return;  
        }  
        const chain = document.getElementById('subscribeChain').value;  
          
        try {  
            const response = await fetch(this.WORKER_URL, {  
                method: 'POST',  
                headers: { 'Content-Type': 'application/json' },  
                body: JSON.stringify({ email, chain, timestamp: new Date().toISOString() })  
            });  
              
            const text = await response.text();  
            console.log('Worker 响应:', text);  
              
            let data;  
            try { data = JSON.parse(text); } catch (e) {  
                throw new Error('Worker 返回异常: ' + text.substring(0, 100));  
            }  
              
            if (data.success) {  
                this.showMessage('✅ 订阅成功！', 'success');  
                document.getElementById('subscribeEmail').value = '';  
                setTimeout(() => this.closeModal(), 2000);  
            } else {  
                this.showMessage('❌ ' + (data.error || '服务器错误'), 'error');  
            }  
        } catch (error) {  
            console.error('订阅错误:', error);  
            this.showMessage('❌ ' + error.message, 'error');  
        }  
    }  
  
    showMessage(text, type) {  
        if (this.message) {  
            this.message.textContent = text;  
            this.message.className = `form-message ${type}`;  
        }  
    }  
}  
  
if (document.readyState === 'loading') {  
    document.addEventListener('DOMContentLoaded', () => window.subscriptionManager = new SubscriptionManager());  
} else {  
    window.subscriptionManager = new SubscriptionManager();  
}  
