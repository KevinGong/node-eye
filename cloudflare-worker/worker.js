export default {  
  async fetch(request, env) {  
    // ✅ 完整的 CORS 响应头  
    const corsHeaders = {  
      'Access-Control-Allow-Origin': '*',  
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',  
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',  
      'Access-Control-Max-Age': '86400'  
    };  
  
    // CORS 预检请求  
    if (request.method === 'OPTIONS') {  
      return new Response(null, { headers: corsHeaders });  
    }  
  
    if (request.method !== 'POST') {  
      return new Response(JSON.stringify({ error: '仅支持 POST' }), {   
        status: 405,   
        headers: corsHeaders   
      });  
    }  
  
    // 1. 读请求体  
    let body;  
    try { body = await request.text(); } catch(e) {  
      return new Response(JSON.stringify({ error: '读取失败: ' + e.message }), {   
        status: 400,   
        headers: corsHeaders   
      });  
    }  
      
    // 2. 解析 JSON  
    let data;  
    try { data = JSON.parse(body); } catch(e) {  
      return new Response(JSON.stringify({ error: 'JSON 格式错误' }), {   
        status: 400,   
        headers: corsHeaders   
      });  
    }  
  
    const { email, chain, timestamp } = data;  
    if (!email || !email.includes('@')) {  
      return new Response(JSON.stringify({ error: '无效的邮箱' }), {   
        status: 400,   
        headers: corsHeaders   
      });  
    }  
  
    // 3. 环境变量  
    const owner = env.GITHUB_OWNER || 'KevinGong';  
    const repo = env.GITHUB_REPO || 'node-eye';  
    const token = env.GITHUB_TOKEN || '';  
      
    console.log('OWNER:', owner);  
    console.log('REPO:', repo);  
    console.log('TOKEN 存在:', !!token);  
    console.log('TOKEN 长度:', token ? token.length : 0);  
  
    if (!token || token.length < 30) {  
      return new Response(JSON.stringify({   
        error: '缺少 GITHUB_TOKEN',  
        help: '请在 Settings → Variables 中添加 GITHUB_TOKEN'  
      }), {   
        status: 500,   
        headers: corsHeaders   
      });  
    }  
  
    // 4. 调用 GitHub API  
    const url = 'https://api.github.com/repos/' + owner + '/' + repo + '/dispatches';  
    console.log('请求 URL:', url);  
  
    let r;  
    try {  
      r = await fetch(url, {  
        method: 'POST',  
        headers: {  
          'Accept': 'application/vnd.github.v3+json',  
          'Authorization': 'token ' + token,  
          'Content-Type': 'application/json',  
          'User-Agent': 'NodeEye'  
        },  
        body: JSON.stringify({   
          event_type: 'new-subscription',   
          client_payload: { email, chain, timestamp }   
        })  
      });  
    } catch(e) {  
      console.error('网络错误:', e.message);  
      return new Response(JSON.stringify({ error: '网络错误: ' + e.message }), {   
        status: 502,   
        headers: corsHeaders   
      });  
    }  
  
    console.log('GitHub 状态:', r.status);  
    const resText = await r.text();  
    console.log('GitHub 响应:', resText.substring(0, 300));  
  
    // 成功  
    if (r.status === 204) {  
      return new Response(JSON.stringify({ success: true }), {   
        status: 200,   
        headers: corsHeaders   
      });  
    }  
  
    // 失败  
    let msg = resText;  
    try { msg = JSON.parse(resText).message || resText; } catch(e) {}  
    return new Response(JSON.stringify({ error: msg }), {   
      status: r.status,   
      headers: corsHeaders   
    });  
  }  
};  
