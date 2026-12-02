/**
 * Chains.js - Chain Configuration Management
 * Manages blockchain chain settings and data loading
 */

class ChainsManager {
    constructor() {
        this.chains = [];
        this.currentChain = null;
        this.dataPath = 'data/';
        this.lastUpdate = null;
    }

    /**
     * Load chain configuration from chains.json
     */
    async loadChains() {
        try {
            const response = await fetch(this.dataPath + 'chains.json');
            if (!response.ok) throw new Error('Failed to load chains.json');
            
            const data = await response.json();
            this.chains = data.chains;
            this.lastUpdate = data.lastUpdate;
            
            if (this.chains.length > 0) {
                this.currentChain = this.chains[0];
            }
            
            return this.chains;
        } catch (error) {
            console.error('Error loading chains:', error);
            throw error;
        }
    }

    /**
     * Load node data for specified chain
     * 直接使用 chains.json 中配置的 dataFile
     * 需要手动更新 chains.json 来切换最新数据文件
     */
    async loadChainData(chainId) {
        try {
            const chain = this.chains.find(c => c.id === chainId);
            if (!chain) throw new Error(`Chain ${chainId} not found`);
            
            // 直接使用配置的 dataFile
            const fileName = chain.dataFile;
            console.log(`Loading data file: ${fileName}`);
            
            const response = await fetch(this.dataPath + fileName);
            if (!response.ok) {
                throw new Error(`Failed to load ${fileName} (HTTP ${response.status})`);
            }
            
            const data = await response.json();
            this.currentChain = chain;
            
            // 存储数据日期（从 timestamp 字段获取）
            this.dataDate = data.timestamp || null;
            
            return data;
        } catch (error) {
            console.error('Error loading chain data:', error);
            throw error;
        }
    }

    /**
     * Get current chain
     */
    getCurrentChain() {
        return this.currentChain;
    }

    /**
     * Get all chains
     */
    getAllChains() {
        return this.chains;
    }

    /**
     * Get data date for display
     */
    getDataDate() {
        if (!this.dataDate) return null;
        
        const currentLang = window.i18n ? window.i18n.getCurrentLang() : 'en';
        const isZh = currentLang === 'zh';
        
        // 格式化日期显示
        const date = new Date(this.dataDate);
        const dateStr = isZh 
            ? date.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' })
            : date.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' });
        
        return dateStr;
    }

    /**
     * Format update time for display
     */
    formatUpdateTime(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;
        
        // Get current language from i18n
        const currentLang = window.i18n ? window.i18n.getCurrentLang() : 'en';
        const isZh = currentLang === 'zh';
        
        // Less than 1 minute ago
        if (diff < 60000) {
            return isZh ? '刚刚更新' : 'Just now';
        }
        // Less than 1 hour ago
        if (diff < 3600000) {
            const minutes = Math.floor(diff / 60000);
            return isZh ? `${minutes}分钟前` : `${minutes} minutes ago`;
        }
        // Today
        if (diff < 86400000) {
            const hours = Math.floor(diff / 3600000);
            return isZh ? `${hours}小时前` : `${hours} hours ago`;
        }
        
        // Show full date
        return date.toLocaleString(isZh ? 'zh-CN' : 'en-US', {
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
}

// Export singleton
window.chainsManager = new ChainsManager();
