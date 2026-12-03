/**
 * App.js - Main Application Logic
 * Updated to support i18n and new data structure
 */

class NodeEyeApp {
    constructor() {
        this.chainsManager = window.chainsManager;
        this.renderer = window.tableRenderer;
        this.subscriptionManager = window.subscriptionManager;
        this.i18n = window.i18n;
        this.currentData = null;
        this.filteredNodes = [];
        this.config = null;
        
        // Bind DOM elements
        this.searchInput = document.getElementById('searchInput');
        this.statusFilter = document.getElementById('statusFilter');
        this.sortSelect = document.getElementById('sortSelect');
        this.languageSelect = document.getElementById('languageSelect');
        this.themeSelect = document.getElementById('themeSelect');
        this.subscribeBtn = document.getElementById('subscribeBtn');
        
        // Pagination buttons
        this.firstPageBtn = document.getElementById('firstPage');
        this.prevPageBtn = document.getElementById('prevPage');
        this.nextPageBtn = document.getElementById('nextPage');
        this.lastPageBtn = document.getElementById('lastPage');
        
        // Bind events
        this.bindEvents();
    }

    /**
     * Initialize application
     */
    async init() {
        try {
            // Load config first
            await this.loadConfig();
            
            // Initialize i18n first
            await this.i18n.init();
            
            // Set language selector value
            if (this.languageSelect) {
                this.languageSelect.value = this.i18n.getCurrentLang();
            }
            
            // Initialize theme
            this.initTheme();
            
            // Set page size from config
            if (this.config && this.config.pageSize) {
                this.renderer.setPageSize(this.config.pageSize);
            }
            
            // Load chain configuration
            await this.chainsManager.loadChains();
            
            // Render chain selector
            this.renderer.renderChainSelect(
                this.chainsManager.getAllChains(),
                this.chainsManager.getCurrentChain().id,
                (chainId) => this.switchChain(chainId)
            );
            
            // Render subscription chain selector
            if (this.subscriptionManager) {
                this.renderer.renderSubscriptionChainSelect(this.chainsManager.getAllChains());
            }
            
            // Load default chain data
            await this.loadCurrentChain();
            
            console.log('Node Eye initialized successfully');
        } catch (error) {
            console.error('Failed to initialize:', error);
            this.renderer.renderEmpty();
        }
    }

    /**
     * Load configuration
     */
    async loadConfig() {
        try {
            const response = await fetch('config.json');
            this.config = await response.json();
        } catch (error) {
            console.warn('Config not found, using defaults');
            this.config = {
                pageSize: 10,
                defaultLanguage: 'zh',
                defaultTheme: 'light'
            };
        }
    }

    /**
     * Initialize theme
     */
    initTheme() {
        const savedTheme = localStorage.getItem('nodeeye_theme') || this.config.defaultTheme || 'light';
        document.body.className = savedTheme + '-theme';
        if (this.themeSelect) {
            this.themeSelect.value = savedTheme;
        }
    }

    /**
     * Load current chain data
     */
    async loadCurrentChain() {
        this.renderer.renderLoading();
        
        try {
            const chainId = this.chainsManager.getCurrentChain().id;
            console.log(`Loading chain: ${chainId}`);
            
            const data = await this.chainsManager.loadChainData(chainId);
            console.log('Data loaded:', data);
            
            if (!data) {
                throw new Error('No data returned');
            }
            
            this.currentData = data;
            
            // Update UI
            this.renderer.renderUpdateTime(data.timestamp || data.lastUpdate);
            this.renderer.renderStats(data, this.chainsManager.getCurrentChain());
            
            // 支持两种数据格式：endpoints 字典 或 nodes 数组
            if (data.endpoints && Object.keys(data.endpoints).length > 0) {
                // 格式 1：endpoints 字典（新格式）
                console.log('Endpoints found:', Object.keys(data.endpoints).length);
                this.filteredNodes = this.convertEndpointsToNodes(data.endpoints);
                console.log(`Loaded ${this.filteredNodes.length} nodes from endpoints`);
            } else if (data.nodes && Array.isArray(data.nodes)) {
                // 格式 2：nodes 数组（旧格式）
                console.log('Nodes array found:', data.nodes.length);
                this.filteredNodes = [...data.nodes];
                console.log(`Loaded ${this.filteredNodes.length} nodes from nodes array`);
            } else {
                console.warn('No endpoints or nodes found in data');
                this.filteredNodes = [];
            }
            
            console.log('Final filteredNodes:', this.filteredNodes.length);
            this.applyFiltersAndSort();
            
        } catch (error) {
            console.error('Failed to load chain data:', error);
            this.renderer.renderEmpty();
            // 显示错误信息
            const tbody = document.getElementById('nodeTableBody');
            if (tbody) {
                tbody.innerHTML = `
                    <tr>
                        <td colspan="13">
                            <div class="empty-state">
                                <div class="empty-state-icon">❌</div>
                                <p>加载失败：${error.message}</p>
                                <p style="font-size: 0.8em; color: var(--text-muted);">请检查 data 目录下是否有正确的数据文件</p>
                            </div>
                        </td>
                    </tr>
                `;
            }
        }
    }

    /**
     * Switch chain
     */
    async switchChain(chainId) {
        // Update current chain
        this.chainsManager.currentChain = 
            this.chainsManager.chains.find(c => c.id === chainId);
        
        // Reset filters
        this.searchInput.value = '';
        this.statusFilter.value = 'all';
        this.sortSelect.value = 'per_month-desc';
        
        // Load new chain data
        await this.loadCurrentChain();
    }

    /**
     * Bind events
     */
    bindEvents() {
        // Language switcher
        if (this.languageSelect) {
            this.languageSelect.addEventListener('change', async (e) => {
                await this.i18n.setLanguage(e.target.value);
                // Re-render table with new language
                this.applyFiltersAndSort();
            });
        }
        
        // Theme switcher
        if (this.themeSelect) {
            this.themeSelect.addEventListener('change', (e) => {
                const theme = e.target.value;
                document.body.className = theme + '-theme';
                localStorage.setItem('nodeeye_theme', theme);
            });
        }
        
        // Subscribe button
        if (this.subscribeBtn && this.subscriptionManager) {
            this.subscribeBtn.addEventListener('click', () => {
                this.subscriptionManager.openModal();
            });
        }
        
        // Pagination buttons
        if (this.firstPageBtn) {
            this.firstPageBtn.addEventListener('click', () => this.renderer.goToFirst());
        }
        if (this.prevPageBtn) {
            this.prevPageBtn.addEventListener('click', () => this.renderer.goToPrev());
        }
        if (this.nextPageBtn) {
            this.nextPageBtn.addEventListener('click', () => this.renderer.goToNext());
        }
        if (this.lastPageBtn) {
            this.lastPageBtn.addEventListener('click', () => this.renderer.goToLast());
        }
        
        // Search input
        this.searchInput.addEventListener('input', () => {
            this.applyFiltersAndSort();
        });

        // Status filter
        this.statusFilter.addEventListener('change', () => {
            this.applyFiltersAndSort();
        });

        // Sort select
        this.sortSelect.addEventListener('change', () => {
            this.applyFiltersAndSort();
        });

        // Table header click for sorting
        document.querySelectorAll('.node-table th[data-sort]').forEach(th => {
            th.addEventListener('click', () => {
                const field = th.dataset.sort;
                this.handleHeaderSort(field);
            });
        });
        
        // Listen for i18n updates
        window.addEventListener('i18n:updated', () => {
            this.applyFiltersAndSort();
        });
    }

    /**
     * Convert endpoints object to nodes array for table display
     */
    convertEndpointsToNodes(endpoints) {
        const nodes = [];
        
        console.log(`Converting ${Object.keys(endpoints).length} endpoints to nodes array`);
        
        for (const [key, endpoint] of Object.entries(endpoints)) {
            nodes.push({
                nodeId: key,
                nodeName: key,
                host: endpoint.host || key.split(':')[0],
                port: endpoint.port || key.split(':')[1],
                ssl: endpoint.ssl || false,
                status: endpoint.status || 'offline',
                lastUpdate: endpoint.last_seen || endpoint.discovered_at || '',
                location: endpoint.ip_address || 'Unknown',
                server_version: endpoint.server_version || '',
                protocol_version: endpoint.protocol_version || '',
                height: 0,
                response_time_ms: endpoint.response_time_ms || null,
                per_hour: endpoint.per_hour || null,  
    per_day: endpoint.per_day || null,  
    per_month: endpoint.per_month || null, 
                error: endpoint.error || null
            });
        }
        
        console.log(`Converted ${nodes.length} nodes`);
        return nodes;
    }

    /**
     * Apply filters and sort
     */
    /**  
 * Apply filters and sort  
 */  
applyFiltersAndSort() {  
    if (!this.filteredNodes) return;  
  
    let nodes = [...this.filteredNodes];  
  
    // 搜索筛选  
    const searchTerm = this.searchInput.value.toLowerCase().trim();  
    if (searchTerm) {  
        nodes = nodes.filter(node =>   
            node.host && node.host.toLowerCase().includes(searchTerm)  
        );  
    }  
  
    // 状态筛选 - 修复：同时匹配 open 和 online  
    const statusFilter = this.statusFilter.value;  
    if (statusFilter !== 'all') {  
        nodes = nodes.filter(node => {  
            const nodeStatus = node.status;  
            // 同时支持 'open' 和 'online'  
            if (statusFilter === 'online' || statusFilter === 'open') {  
                return nodeStatus === 'online' || nodeStatus === 'open';  
            } else if (statusFilter === 'offline') {  
                return nodeStatus === 'offline';  
            }  
            return true;  
        });  
    }  
  
    // 排序  
    const sortValue = this.sortSelect.value;  
    this.sortNodes(nodes, sortValue);  
  
    this.renderer.renderNodes(nodes);  
}  


    /**
     * Sort nodes
     */
    sortNodes(nodes, sortValue) {
        const [field, order] = sortValue.split('-');
        const isDesc = order === 'desc';

        nodes.sort((a, b) => {
            let valueA = a[field];
            let valueB = b[field];

            // Special handling for different field types
            if (field === 'host') {
                valueA = valueA.toLowerCase();
                valueB = valueB.toLowerCase();
            } else if (field === 'ssl') {
                valueA = valueA ? 1 : 0;
                valueB = valueB ? 1 : 0;
            } else if (field === 'last_seen') {
                valueA = new Date(valueA || 0);
                valueB = new Date(valueB || 0);
            } else if (['per_hour', 'per_day', 'per_month', 'height', 'port', 'response_time_ms'].includes(field)) {
                valueA = Number(valueA) || 0;
                valueB = Number(valueB) || 0;
            }

            if (valueA < valueB) return isDesc ? 1 : -1;
            if (valueA > valueB) return isDesc ? -1 : 1;
            return 0;
        });
    }

    /**
     * Handle header click sort
     */
    handleHeaderSort(field) {
        const sortMap = {
            'host': 'host-desc',
            'port': 'port-desc',
            'ssl': 'ssl-desc',
            'height': 'height-desc',
            'server_version': 'height-desc',
            'protocol_version': 'height-desc',
            'status': 'height-desc',
            'last_seen': 'last_seen-desc',
            'response_time_ms': 'response_time_ms-desc',
            'per_hour': 'per_hour-desc',
            'per_day': 'per_day-desc',
            'per_month': 'per_month-desc'
        };

        const sortValue = sortMap[field] || 'height-desc';
        this.sortSelect.value = sortValue;
        this.applyFiltersAndSort();
    }

    /**
     * Auto refresh (optional feature)
     */
    startAutoRefresh(intervalMs = 60000) {
        setInterval(async () => {
            console.log('Auto-refreshing...');
            await this.loadCurrentChain();
        }, intervalMs);
    }
}

// Start application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new NodeEyeApp();
    window.app.init();
    
    // Optional: enable auto-refresh (every 60 seconds)
    // window.app.startAutoRefresh(60000);
});
