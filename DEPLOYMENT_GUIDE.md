# 前端部署配置指南

## Nginx 配置建議

### 1. SPA 路由支持配置

```nginx
# /etc/nginx/sites-available/postcraft-smm-frontend
server {
    listen 80;
    listen [::]:80;
    server_name up1.my www.up1.my;

    # 強制 HTTPS 重定向
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name up1.my www.up1.my;

    # SSL 配置
    ssl_certificate /path/to/ssl/certificate.crt;
    ssl_certificate_key /path/to/ssl/private.key;
    
    # 安全設定
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES128-GCM-SHA256:ECDHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;

    # 靜態文件根目錄
    root /var/www/postcraft-smm-frontend/dist;
    index index.html;

    # 靜態資源緩存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        add_header Access-Control-Allow-Origin "*";
    }

    # SPA 路由支持 - 解決刷新 404 問題
    location / {
        try_files $uri $uri/ /index.html;
        
        # CORS 設定
        add_header Access-Control-Allow-Origin "https://up1.my, https://www.up1.my" always;
        add_header Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS" always;
        add_header Access-Control-Allow-Headers "Origin, X-Requested-With, Content-Type, Accept, Authorization, X-CSRF-Token" always;
        add_header Access-Control-Allow-Credentials "true" always;
        
        # 處理 OPTIONS 預檢請求
        if ($request_method = 'OPTIONS') {
            add_header Access-Control-Allow-Origin "https://up1.my, https://www.up1.my";
            add_header Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS";
            add_header Access-Control-Allow-Headers "Origin, X-Requested-With, Content-Type, Accept, Authorization, X-CSRF-Token";
            add_header Access-Control-Allow-Credentials "true";
            add_header Access-Control-Max-Age 3600;
            add_header Content-Type "text/plain charset=UTF-8";
            add_header Content-Length 0;
            return 204;
        }
    }

    # API 代理（如果需要）
    location /api/ {
        proxy_pass http://localhost:3300/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # CORS 設定
        add_header Access-Control-Allow-Origin "https://up1.my, https://www.up1.my" always;
        add_header Access-Control-Allow-Credentials "true" always;
    }

    # 安全頭設定
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;

    # Gzip 壓縮
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_proxied expired no-cache no-store private must-revalidate auth;
    gzip_types
        text/plain
        text/css
        text/xml
        text/javascript
        application/x-javascript
        application/xml+rss
        application/javascript
        application/json;
}
```

## 前端環境變數配置

### 生產環境配置

```bash
# .env.production
VITE_API_BASE_URL=https://api.up1.my
VITE_APP_NAME=UP1.my 超級流量
VITE_APP_VERSION=1.0.0
VITE_BACKEND_BASE_URL=https://api.up1.my
```

### 開發環境配置

```bash
# .env.development
VITE_API_BASE_URL=http://localhost:3300
VITE_APP_NAME=UP1.my 超級流量 (Dev)
VITE_APP_VERSION=1.0.0-dev
VITE_BACKEND_BASE_URL=http://localhost:3300
```

## 構建和部署腳本

### package.json 腳本

```json
{
  "scripts": {
    "dev": "vite --port 5175",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "build:prod": "NODE_ENV=production npm run build",
    "deploy": "npm run build:prod && rsync -avz dist/ user@server:/var/www/postcraft-smm-frontend/",
    "nginx:test": "nginx -t",
    "nginx:reload": "sudo systemctl reload nginx"
  }
}
```

### 部署腳本

```bash
#!/bin/bash
# deploy.sh

set -e

echo "🚀 開始部署前端..."

# 1. 構建生產版本
echo "📦 構建生產版本..."
npm run build:prod

# 2. 上傳到服務器
echo "📤 上傳文件到服務器..."
rsync -avz --delete dist/ user@your-server.com:/var/www/postcraft-smm-frontend/

# 3. 測試 Nginx 配置
echo "🔍 測試 Nginx 配置..."
ssh user@your-server.com "sudo nginx -t"

# 4. 重載 Nginx
echo "🔄 重載 Nginx..."
ssh user@your-server.com "sudo systemctl reload nginx"

echo "✅ 部署完成！"
echo "🌐 網站: https://up1.my"
```

## 前端配置更新

需要更新前端的 HTTP 配置以支持 CORS：

```typescript
// src/lib/http.ts 的額外配置

// 確保 credentials 設置正確
export const http = axios.create({
  baseURL: ENV.BACKEND_BASE_URL,
  withCredentials: true, // 重要：允許發送 Cookie
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  }
});

// 添加請求攔截器確保 CORS 頭
http.interceptors.request.use(
  (config) => {
    // 確保每個請求都帶上必要的頭
    config.headers['Accept'] = 'application/json';
    return config;
  },
  (error) => Promise.reject(error)
);
```

## 檢查清單

### 部署前檢查

- [ ] 確認所有環境變數正確設置
- [ ] 運行 `npm run build` 無錯誤
- [ ] 測試生產版本：`npm run preview`
- [ ] 確認 API 端點在生產環境可訪問
- [ ] SSL 證書配置正確
- [ ] DNS 配置指向正確服務器

### 部署後檢查

- [ ] 主頁正常載入：https://up1.my
- [ ] SPA 路由工作：直接訪問 https://up1.my/app/dashboard
- [ ] 刷新頁面不出現 404
- [ ] API 請求正常工作
- [ ] CORS 無錯誤
- [ ] Cookie 和會話正常
- [ ] 靜態資源正確緩存

### 常見問題排查

1. **SPA 刷新 404**：確認 `try_files $uri $uri/ /index.html;` 配置
2. **CORS 錯誤**：檢查 Access-Control-Allow-Origin 設置
3. **API 無法訪問**：確認代理配置和防火牆設置
4. **靜態資源載入失敗**：檢查文件路徑和權限

## 監控建議

```bash
# 設置日誌監控
tail -f /var/log/nginx/access.log | grep -E "(404|500|502)"

# 檢查 Nginx 狀態
sudo systemctl status nginx

# 檢查 SSL 證書過期時間
openssl x509 -in /path/to/certificate.crt -noout -dates
```