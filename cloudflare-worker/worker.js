/**
 * Cloudflare Worker - Node Eye Subscription
 * 
 * 功能：代理 GitHub API 调用，安全存储 Token
 * 
 * 部署步骤：
 * 1. 访问 https://dash.cloudflare.com
 * 2. Workers & Pages → Create application → Create Worker
 * 3. 复制本代码到 Worker 编辑器
 * 4. 配置环境变量（GITHUB_OWNER, GITHUB_REPO, GITHUB_TOKEN）
 * 5. Deploy
 */

export default {
  async fetch(request, env) {
    // CORS 预检请求
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type'
        }
      });
    }

    // 只处理 POST 请求
    if (request.method !== 'POST') {
      return new Response('Method not allowed', { status: 405 });
    }

    try {
      const data = await request.json();
      const { email, chain, timestamp } = data;

      // 验证邮箱
      if (!email || !email.includes('@')) {
        return new Response(JSON.stringify({ error: '无效的邮箱地址' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
        });
      }

      // 验证环境变量
      if (!env.GITHUB_OWNER || !env.GITHUB_REPO || !env.GITHUB_TOKEN) {
        return new Response(JSON.stringify({ error: '服务器配置错误' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
        });
      }

      // 调用 GitHub API 触发 Actions
      const githubUrl = `https://api.github.com/repos/${env.GITHUB_OWNER}/${env.GITHUB_REPO}/dispatches`;
      
      const githubResponse = await fetch(githubUrl, {
        method: 'POST',
        headers: {
          'Accept': 'application/vnd.github.v3+json',
          'Authorization': `token ${env.GITHUB_TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          event_type: 'new-subscription',
          client_payload: { email, chain, timestamp }
        })
      });

      if (!githubResponse.ok) {
        const error = await githubResponse.json();
        throw new Error(error.message || 'GitHub API 调用失败');
      }

      return new Response(JSON.stringify({ success: true, message: '订阅已提交' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
      });

    } catch (error) {
      console.error('Worker error:', error);
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
      });
    }
  }
};
