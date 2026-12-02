/**  
 * Subscription.js - 测试版本（直接调用 GitHub API）  
 * ⚠️ 仅用于测试！Token 会公开暴露！  
 */  
  
class SubscriptionManager {  
    constructor() {  
        this.modal = document.getElementById('subscribeModal');  
        this.form = document.getElementById('subscribeForm');  
        this.message = document.getElementById('subscribeMessage');  
        this.closeBtn = document.getElementById('modalClose');  
        this.subscribeBtn = document.getElementById('subscribeBtn');  
          
        // ⚠️ 临时测试 Token（测试完立即删除！）  
        this.GITHUB_TOKEN = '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';  
          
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
        document.getElementById('subscribeEmail').value = '';  
        document.getElementById('subscribeEmail').focus();  
    }  
  
    closeModal() {  
        if (this.modal) this.modal.style.display = 'none';  
    }  
  
    getCurrentChain() {  
        if (window.app && window.app.currentChain) return window.app.currentChain.name;  
        return 'Bitcoin';  
    }  
  
    async handleSubmit(e) {  
        e.preventDefault();  
        const email = document.getElementById('subscribeEmail').value.trim();  
        if (!email || !email.includes('@')) {  
            this.showMessage('请输入有效的邮箱地址', 'error');  
            return;  
        }  
        this.showMessage('正在提交...', 'success');  
  
        try {  
            const response = await fetch(  
                'https://api.github.com/repos/KevinGong/node-eye/dispatches',  
                {  
                    method: 'POST',  
                    headers: {  
                        'Accept': 'application/vnd.github.v3+json',  
                        'Authorization': 'token ' + this.GITHUB_TOKEN,  
                        'Content-Type': 'application/json'  
                    },  
                    body: JSON.stringify({  
                        event_type: 'new-subscription',  
                        client_payload: {  
                            email: email,  
                            chain: document.getElementById('subscribeChain').value,  
                            timestamp: new Date().toISOString()  
                        }  
                    })  
                }  
            );  
  
            console.log('状态码:', response.status);  
            const text = await response.text();  
            console.log('响应体:', text);  
  
            if (response.ok) {  
                this.showMessage('✅ 订阅成功！', 'success');  
            } else {  
                this.showMessage('❌ 失败：' + text, 'error');  
            }  
        } catch (error) {  
            this.showMessage('❌ 错误：' + error.message, 'error');  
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
    document.addEventListener('DOMContentLoaded', () => {  
        window.subscriptionManager = new SubscriptionManager();  
    });  
} else {  
    window.subscriptionManager = new SubscriptionManager();  
}  
