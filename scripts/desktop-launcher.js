import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { exec } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.join(__dirname, '../dist');
const PORT = 4399;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf'
};

let lastHeartbeat = Date.now();
let initialHeartbeatReceived = false;
const startTime = Date.now();

// 1. 创建微型静态服务器与智能心跳监控
const server = http.createServer((req, res) => {
  const urlPath = req.url.split('?')[0];

  // 接收心跳
  if (urlPath === '/api/heartbeat') {
    lastHeartbeat = Date.now();
    initialHeartbeatReceived = true;
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  // 接收页面主动关闭信号
  if (urlPath === '/api/shutdown') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ shutting_down: true }));
    // 延迟 2.5 秒退出（防止用户只是刷新页面）
    setTimeout(() => {
      if (Date.now() - lastHeartbeat >= 2000) {
        console.log('[自动退出] 页面已关闭，后台服务自动终止。');
        process.exit(0);
      }
    }, 2500);
    return;
  }

  // 静态资源分发
  let filePath = path.join(DIST_DIR, urlPath === '/' ? 'index.html' : urlPath);

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(500);
      res.end('Server Error');
      return;
    }

    // 若是 index.html，注入保底心跳脚本与退出通知
    if (ext === '.html' || filePath.endsWith('index.html')) {
      let html = content.toString('utf-8');
      const heartbeatScript = `
        <script>
          (function() {
            function ping() { fetch('/api/heartbeat').catch(function(){}); }
            setInterval(ping, 1500);
            ping();
            window.addEventListener('beforeunload', function() {
              if (navigator.sendBeacon) {
                navigator.sendBeacon('/api/shutdown');
              }
            });
          })();
        </script>
      `;
      html = html.replace('</body>', `${heartbeatScript}</body>`);
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
      return;
    }

    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  });
});

server.listen(PORT, () => {
  const targetUrl = `http://localhost:${PORT}`;
  console.log(`=================================================`);
  console.log(` 🎓 港校申请与材料管家已启动`);
  console.log(` 🌐 访问地址: ${targetUrl}`);
  console.log(` 💡 提示：关闭浏览器窗口后，后台服务将自动退出`);
  console.log(`=================================================`);

  // 启动浏览器窗口
  launchBrowser(targetUrl);
});

// 心跳看门狗：如果页面已打开过，但在 4 秒内未收到任何心跳，判定为浏览器已被关闭
setInterval(() => {
  if (initialHeartbeatReceived) {
    if (Date.now() - lastHeartbeat > 4000) {
      console.log('\n[自动退出] 检测到应用窗口已全部关闭，服务自动终止。');
      process.exit(0);
    }
  } else {
    // 启动 45 秒内若从未收到过心跳，自动退出防僵尸
    if (Date.now() - startTime > 45000) {
      console.log('\n[超时退出] 未检测到浏览器接入，服务已自动退出。');
      process.exit(0);
    }
  }
}, 1500);

/**
 * 启动浏览器 (优先使用 Edge / Chrome App 独立窗口模式，无地址栏干扰)
 */
function launchBrowser(url) {
  // 在 Windows 上，msedge / chrome 可通过系统 start 命令直接唤起 App 独立窗口
  exec(`start msedge --app="${url}"`, (err) => {
    if (err) {
      exec(`start chrome --app="${url}"`, (err2) => {
        if (err2) {
          exec(`start "" "${url}"`);
        }
      });
    }
  });
}
