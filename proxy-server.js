const http = require('http');
require('dotenv').config();

const PORT = process.env.PORT || 3000;
const N8N_WEBHOOK = process.env.N8N_WEBHOOK_URL || 'http://localhost:5678/webhook-test/bfc2e67d-d8d2-43ea-93fc-fd3c60f9e1bb';

const server = http.createServer(async (req, res) => {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');

    // Handle preflight requests
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    // Handle mock endpoint for testing
    if (req.url === '/webhook/mock' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                console.log('📩 Received message:', data.message);
                
                const response = {
                    message: `✓ Message received: "${data.message}" (n8n webhook not active - using mock endpoint)`
                };
                
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify(response));
            } catch (error) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Invalid JSON' }));
            }
        });
        return;
    }

    // Only handle POST requests to /webhook
    if (req.url === '/webhook' && req.method === 'POST') {
        let body = '';
        
        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', () => {
            // Log incoming request
            try {
                const data = JSON.parse(body);
                if (data.type === 'file' && data.files) {
                    console.log(`📎 File upload: ${data.files.length} file(s)`);
                    data.files.forEach(f => console.log(`   - ${f.name} (${f.type}, ${(f.size/1024).toFixed(2)}KB)`));
                } else {
                    console.log(`💬 Message: ${data.message}`);
                }
            } catch (e) {
                console.log('📩 Request received (non-JSON)');
            }

            // Forward request to n8n
            const options = {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Content-Length': Buffer.byteLength(body)
                }
            };

            const proxyReq = http.request(N8N_WEBHOOK, options, (proxyRes) => {
                let responseData = '';

                proxyRes.on('data', chunk => {
                    responseData += chunk.toString();
                });

                proxyRes.on('end', () => {
                    console.log(`✅ n8n response: ${proxyRes.statusCode}`);
                    if (proxyRes.statusCode >= 400) {
                        console.error(`❌ Error response: ${responseData}`);
                    }
                    res.writeHead(proxyRes.statusCode, {
                        'Content-Type': proxyRes.headers['content-type'] || 'application/json',
                        'Access-Control-Allow-Origin': '*'
                    });
                    res.end(responseData);
                });
            });

            proxyReq.on('error', (error) => {
                console.error('❌ Error forwarding to n8n:', error);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ 
                    error: 'Failed to connect to n8n webhook',
                    message: error.message 
                }));
            });

            proxyReq.write(body);
            proxyReq.end();
        });
    } else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Not found' }));
    }
});

server.listen(PORT, () => {
    console.log(`\n🚀 Proxy server running on http://localhost:${PORT}`);
    console.log(`📡 Forwarding requests to: ${N8N_WEBHOOK}`);
    console.log(`\n✅ CORS enabled - ready to receive requests\n`);
});
