/**
 * Renderer.js - Page Rendering
 * Updated to support new table columns and i18n
 */

class TableRenderer {
    constructor() {
        this.tableBody = document.getElementById('nodeTableBody');
        this.i18n = window.i18n;
        this.currentPage = 1;
        this.pageSize = 10; // Default, will be loaded from config
        this.allNodes = [];
    }

    /**
     * Set page size from config
     */
    setPageSize(size) {
        this.pageSize = size;
        this.currentPage = 1;
    }

    /**
     * Render node table with pagination
     */
    renderNodes(nodes) {
        if (!nodes || nodes.length === 0) {
            this.renderEmpty();
            this.renderPagination(0);
            return;
        }

        this.allNodes = nodes;
        const totalPages = Math.ceil(nodes.length / this.pageSize);
        
        // Ensure current page is valid
        if (this.currentPage > totalPages) {
            this.currentPage = totalPages;
        }
        
        // Get nodes for current page
        const start = (this.currentPage - 1) * this.pageSize;
        const end = start + this.pageSize;
        const pageNodes = nodes.slice(start, end);

        const html = pageNodes.map((node, index) => this.renderNodeRow(node, start + index + 1)).join('');
        this.tableBody.innerHTML = html;
        
        // Bind copy button events
        this.bindCopyButtons();
        
        // Render pagination
        this.renderPagination(nodes.length);
    }

    /**
     * Render single node row
     */
    renderNodeRow(node, index) {
        const statusClass = node.status === 'open' || node.status === 'online' ? 'online' : 'offline';
        const statusText = this.i18n ? this.i18n.t(`status.${node.status}`) : (statusClass === 'online' ? 'Open' : 'Offline');
        const hostPort = node.nodeId || `${node.host}:${node.port}`;
        
        return `
            <tr>
                <td class="col-index">${index}</td>
                <td class="col-host">
                    <div class="host-cell">
                        <span class="host-text" title="${this.escapeHtml(node.host)}">${this.escapeHtml(node.host)}</span>
                        <button class="copy-btn" data-copy="${this.escapeHtml(hostPort)}" title="${this.i18n ? this.i18n.t('copyAddress') : 'Copy node address'}">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                            </svg>
                        </button>
                    </div>
                </td>
                <td class="col-port">${node.port || '-'}</td>
                <td class="col-ssl">${this.renderSslIcon(node.ssl)}</td>
                <td class="col-height">${node.height ? this.formatNumber(node.height) : '-'}</td>
                <td class="col-version">${this.escapeHtml(node.server_version || '')}</td>
                <td class="col-protocol">${node.protocol_version || '-'}</td>
                <td class="col-status">${this.renderStatus(statusClass, statusText)}</td>
                <td class="col-lastseen">${this.formatLastSeen(node.last_seen)}</td>
                <td class="col-response">${node.response_time_ms ? Math.round(node.response_time_ms) + ' ms' : '-'}</td>
                // ✅ 显示 per_hour, per_day, per_month  
<td class="col-uptime">${this.renderUptimeCell(node.per_hour)}</td>  
<td class="col-uptime">${this.renderUptimeCell(node.per_day)}</td>  
<td class="col-uptime">${this.renderUptimeCell(node.per_month)}</td>  

            </tr>
        `;
    }

    /**
     * Format last_seen time
     */
    formatLastSeen(lastSeen) {
        if (!lastSeen) return '-';
        try {
            const date = new Date(lastSeen);
            const now = new Date();
            const diff = now - date;
            
            const currentLang = this.i18n ? this.i18n.getCurrentLang() : 'en';
            const isZh = currentLang === 'zh';
            
            if (diff < 3600000) {
                const minutes = Math.floor(diff / 60000);
                return isZh ? `${minutes}分钟前` : `${minutes}m ago`;
            } else if (diff < 86400000) {
                const hours = Math.floor(diff / 3600000);
                return isZh ? `${hours}小时前` : `${hours}h ago`;
            } else {
                return date.toLocaleDateString(isZh ? 'zh-CN' : 'en-US', {
                    month: '2-digit',
                    day: '2-digit'
                });
            }
        } catch (e) {
            return lastSeen;
        }
    }

    /**
     * Render SSL icon
     */
    renderSslIcon(ssl) {
        if (ssl) {
            return '<span class="ssl-badge ssl-yes">✓ SSL</span>';
        } else {
            return '<span class="ssl-badge ssl-no">✗ TCP</span>';
        }
    }

    /**
     * Render uptime cell with bar
     * value is already a percentage (0-100), not a decimal
     */
    renderUptimeCell(value) {
        if (value === undefined || value === null || value === 0) {
            return '-';
        }
        
        // value is already 0-100, don't multiply
        const percentage = value.toFixed(2);
        let level = 'high';
        if (value < 90) level = 'low';
        else if (value < 98) level = 'medium';
        
        return `
            <div class="uptime-bar">
                <span class="uptime-value">${percentage}%</span>
                <div class="uptime-progress">
                    <div class="uptime-fill ${level}" style="width: ${Math.min(value, 100)}%"></div>
                </div>
            </div>
        `;
    }

    /**
     * Render status badge
     */
    renderStatus(statusClass, statusText) {
        return `
            <span class="status-badge ${statusClass}">
                <span class="status-dot ${statusClass}"></span>
                ${statusText}
            </span>
        `;
    }

    /**
     * Render empty state
     */
    renderEmpty() {
        const emptyText = this.i18n ? this.i18n.t('empty') : 'No matching nodes found';
        this.tableBody.innerHTML = `
            <tr>
                <td colspan="13">
                    <div class="empty-state">
                        <div class="empty-state-icon">📭</div>
                        <p>${emptyText}</p>
                    </div>
                </td>
            </tr>
        `;
    }

    /**
     * Render loading state
     */
    renderLoading() {
        const loadingText = this.i18n ? this.i18n.t('loading') : 'Loading node data...';
        this.tableBody.innerHTML = `
            <tr>
                <td colspan="13">
                    <div class="loading">
                        <div class="loading-spinner"></div>
                        <span>${loadingText}</span>
                    </div>
                </td>
            </tr>
        `;
    }

    /**
     * Render statistics
     */
    renderStats(data, chain) {
        let total, online, offline, avgResponse;
        
        // 优先级 1：从 summary 读取（新格式）
        if (data.summary) {
            total = data.summary.total || 0;
            online = data.summary.online || 0;
            offline = data.summary.offline || 0;
            avgResponse = data.summary.avg_response_time;
            console.log('Stats from summary:', {total, online, offline});
        } 
        // 优先级 2：从 endpoints 计算（新格式，但无 summary）
        else if (data.endpoints) {
            const endpoints = Object.values(data.endpoints);
            total = endpoints.length;
            online = endpoints.filter(e => e.status === 'open' || e.status === 'online').length;
            offline = total - online;
            // 计算平均响应时间
            const validResponses = endpoints.filter(e => e.response_time_ms !== null && e.response_time_ms !== undefined);
            avgResponse = validResponses.length > 0 
                ? validResponses.reduce((sum, e) => sum + e.response_time_ms, 0) / validResponses.length
                : null;
            console.log('Stats calculated from endpoints:', {total, online, offline});
        } 
        // 优先级 3：从 nodes 数组计算（旧格式）
        else if (data.nodes && Array.isArray(data.nodes)) {
            const nodes = data.nodes;
            total = nodes.length;
            online = nodes.filter(n => n.status === 'open' || n.status === 'online').length;
            offline = total - online;
            // 计算平均响应时间
            const validResponses = nodes.filter(n => n.response_time_ms !== null && n.response_time_ms !== undefined);
            avgResponse = validResponses.length > 0 
                ? validResponses.reduce((sum, n) => sum + n.response_time_ms, 0) / validResponses.length
                : null;
            console.log('Stats calculated from nodes:', {total, online, offline});
        } 
        // 默认值
        else {
            total = 0;
            online = 0;
            offline = 0;
            avgResponse = null;
            console.warn('No data found for stats calculation');
        }

        // 更新 UI
        document.getElementById('currentChain').textContent = `${chain.icon} ${chain.name}`;
        document.getElementById('totalNodes').textContent = total;
        document.getElementById('onlineNodes').textContent = online;
        document.getElementById('offlineNodes').textContent = offline;
        
        // 显示平均响应时间或其他统计
        if (avgResponse !== null && avgResponse !== undefined) {
            document.getElementById('avgUptime').textContent = `${Math.round(avgResponse)} ms`;
        } else {
            document.getElementById('avgUptime').textContent = '-';
        }
    }

    /**
     * Render chain selector
     */
    renderChainSelect(chains, currentChainId, onChange) {
        const select = document.getElementById('chainSelect');
        select.innerHTML = chains.map(chain => `
            <option value="${chain.id}" ${chain.id === currentChainId ? 'selected' : ''}>
                ${chain.icon} ${chain.name} (${chain.symbol})
            </option>
        `).join('');
        
        select.addEventListener('change', (e) => {
            onChange(e.target.value);
        });
    }

    /**
     * Render update time
     */
    renderUpdateTime(timestamp) {
        document.getElementById('lastUpdate').textContent = 
            window.chainsManager.formatUpdateTime(timestamp);
    }

    /**
     * Render data date
     */
    renderDataDate() {
        const dataDateEl = document.getElementById('dataDate');
        if (!dataDateEl) return;
        
        const dataDate = window.chainsManager.getDataDate();
        const currentLang = window.i18n ? window.i18n.getCurrentLang() : 'en';
        const isZh = currentLang === 'zh';
        
        if (dataDate) {
            // 解析 timestamp 格式：2026-011-27T03:05:28.968162
            try {
                const date = new Date(dataDate);
                const dateStr = date.toLocaleDateString(isZh ? 'zh-CN' : 'en-US', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit'
                });
                dataDateEl.textContent = isZh ? `数据日期：${dateStr}` : `Data Date: ${dateStr}`;
            } catch (e) {
                dataDateEl.textContent = isZh ? `数据日期：${dataDate}` : `Data Date: ${dataDate}`;
            }
        } else {
            dataDateEl.textContent = isZh ? '数据日期：--' : 'Data Date: --';
        }
    }

    /**
     * Render subscription chain selector
     */
    renderSubscriptionChainSelect(chains) {
        const select = document.getElementById('subscribeChain');
        if (!select) return;
        
        select.innerHTML = chains.map(chain => `
            <option value="${chain.id}">
                ${chain.icon} ${chain.name} (${chain.symbol})
            </option>
        `).join('');
    }

    /**
     * Utility: Escape HTML
     */
    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * Utility: Format number with thousands separator
     */
    formatNumber(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }

    /**
     * Bind copy button events
     */
    bindCopyButtons() {
        document.querySelectorAll('.copy-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const text = btn.dataset.copy;
                const copySuccess = this.i18n ? this.i18n.t('copySuccess') : 'Copied!';
                
                try {
                    await navigator.clipboard.writeText(text);
                    btn.classList.add('copied');
                    btn.title = copySuccess;
                    setTimeout(() => {
                        btn.classList.remove('copied');
                        btn.title = this.i18n ? this.i18n.t('copyAddress') : 'Copy node address';
                    }, 2000);
                } catch (err) {
                    const textarea = document.createElement('textarea');
                    textarea.value = text;
                    document.body.appendChild(textarea);
                    textarea.select();
                    document.execCommand('copy');
                    document.body.removeChild(textarea);
                    btn.classList.add('copied');
                    btn.title = copySuccess;
                    setTimeout(() => {
                        btn.classList.remove('copied');
                        btn.title = this.i18n ? this.i18n.t('copyAddress') : 'Copy node address';
                    }, 2000);
                }
            });
        });
    }

    /**
     * Render pagination
     */
    renderPagination(totalItems) {
        const totalPages = Math.max(1, Math.ceil(totalItems / this.pageSize));
        const start = totalItems === 0 ? 0 : (this.currentPage - 1) * this.pageSize + 1;
        const end = Math.min(this.currentPage * this.pageSize, totalItems);

        // Update pagination info
        const startEl = document.getElementById('paginationStart');
        const endEl = document.getElementById('paginationEnd');
        const totalEl = document.getElementById('paginationTotal');
        const currentPageEl = document.getElementById('currentPage');
        const totalPagesEl = document.getElementById('totalPages');

        if (startEl) startEl.textContent = start;
        if (endEl) endEl.textContent = end;
        if (totalEl) totalEl.textContent = totalItems;
        if (currentPageEl) currentPageEl.textContent = this.currentPage;
        if (totalPagesEl) totalPagesEl.textContent = totalPages;

        // Update button states
        const firstBtn = document.getElementById('firstPage');
        const prevBtn = document.getElementById('prevPage');
        const nextBtn = document.getElementById('nextPage');
        const lastBtn = document.getElementById('lastPage');

        if (firstBtn) firstBtn.disabled = this.currentPage === 1;
        if (prevBtn) prevBtn.disabled = this.currentPage === 1;
        if (nextBtn) nextBtn.disabled = this.currentPage >= totalPages;
        if (lastBtn) lastBtn.disabled = this.currentPage >= totalPages;
    }

    /**
     * Go to specific page
     */
    goToPage(page) {
        const totalPages = Math.ceil(this.allNodes.length / this.pageSize);
        if (page < 1) page = 1;
        if (page > totalPages) page = totalPages;
        this.currentPage = page;
        this.renderNodes(this.allNodes);
    }

    /**
     * Go to first page
     */
    goToFirst() {
        this.currentPage = 1;
        this.renderNodes(this.allNodes);
    }

    /**
     * Go to previous page
     */
    goToPrev() {
        if (this.currentPage > 1) {
            this.currentPage--;
            this.renderNodes(this.allNodes);
        }
    }

    /**
     * Go to next page
     */
    goToNext() {
        const totalPages = Math.ceil(this.allNodes.length / this.pageSize);
        if (this.currentPage < totalPages) {
            this.currentPage++;
            this.renderNodes(this.allNodes);
        }
    }

    /**
     * Go to last page
     */
    goToLast() {
        this.currentPage = Math.ceil(this.allNodes.length / this.pageSize);
        this.renderNodes(this.allNodes);
    }
}

// Export singleton
window.tableRenderer = new TableRenderer();
