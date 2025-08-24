# PostCraft SMM Proxy - 部署文档

## 📋 项目概述

PostCraft SMM Proxy 是一个独立的 API 代理服务器，专门用于代理 Peakerr API 请求，实现前后端分离部署。

### 🎯 主要功能

- **API 代理**: 安全代理 Peakerr API 请求
- **CORS 处理**: 配置跨域访问策略
- **错误处理**: 统一的错误处理和日志记录
- **健康检查**: 提供服务状态检查端点
- **生产就绪**: 包含安全、压缩、日志等中间件

### 🛠️ 技术栈

- **运行时**: Node.js 18+
- **框架**: Express.js + TypeScript
- **安全**: Helmet + CORS
- **部署**: Docker + Docker Compose

## 🚀 部署指南

### 方案 1: Render 部署

1. **创建 Render 服务**
   ```bash
   # 1. Fork 代理仓库到你的 GitHub
   # 2. 在 Render 创建新的 Web Service
   # 3. 连接 GitHub 仓库
   ```

2. **配置环境变量**
   ```env
   NODE_ENV=production
   PORT=10000
   PEAKERR_API_KEY=your_peakerr_api_key
   ALLOWED_ORIGINS=https://your-frontend-domain.com
   ```

3. **构建配置**
   ```bash
   Build Command: npm ci && npm run build
   Start Command: npm start
   ```

### 方案 2: Railway 部署

1. **连接仓库**
   ```bash
   # 1. 在 Railway 创建新项目
   # 2. 连接 GitHub 仓库
   # 3. Railway 会自动检测 Dockerfile
   ```

2. **配置环境变量**
   ```env
   PEAKERR_API_KEY=your_peakerr_api_key
   ALLOWED_ORIGINS=https://your-frontend-domain.com
   ```

### 方案 3: VPS 部署

1. **使用 Docker**
   ```bash
   # 克隆仓库
   git clone https://github.com/your-username/postcraft-smm-proxy.git
   cd postcraft-smm-proxy
   
   # 配置环境变量
   cp .env.example .env
   # 编辑 .env 文件，填入你的配置
   
   # 构建并启动
   docker-compose up -d
   ```

2. **使用 PM2**
   ```bash
   # 安装依赖
   npm ci --only=production
   
   # 构建项目
   npm run build
   
   # 使用 PM2 启动
   npm install -g pm2
   pm2 start dist/index.js --name "smm-proxy"
   ```

### 方案 4: Vercel 部署

1. **配置 vercel.json**
   ```json
   {
     "version": 2,
     "builds": [
       {
         "src": "src/index.ts",
         "use": "@vercel/node"
       }
     ],
     "routes": [
       {
         "src": "/(.*)",
         "dest": "src/index.ts"
       }
     ],
     "env": {
       "NODE_ENV": "production"
     }
   }
   ```

## 🔧 环境变量配置

### 必需变量

| 变量名 | 说明 | 示例 |
|--------|------|------|
| `PEAKERR_API_KEY` | Peakerr API 密钥 | `your_api_key_here` |
| `ALLOWED_ORIGINS` | 允许的前端域名 | `https://app.example.com` |

### 可选变量

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `PORT` | 服务端口 | `3300` |
| `NODE_ENV` | 运行环境 | `development` |
| `PEAKERR_API_URL` | Peakerr API 地址 | `https://peakerr.com/api/v2` |

## 🏃‍♂️ 本地开发

```bash
# 安装依赖
npm install

# 配置环境变量
cp .env.example .env
# 编辑 .env 文件

# 启动开发服务器
npm run dev

# 类型检查
npm run type-check

# 构建生产版本
npm run build
```

## 🔍 健康检查

部署后可以通过以下端点检查服务状态：

```bash
# 健康检查
GET https://your-proxy-domain.com/health

# 预期响应
{
  "status": "ok",
  "timestamp": "2025-01-15T10:30:00.000Z",
  "service": "postcraft-smm-proxy",
  "version": "1.0.0"
}
```

## 📡 API 端点

| 方法 | 端点 | 说明 |
|------|------|------|
| `GET` | `/health` | 健康检查 |
| `POST` | `/api/peakerr/services` | 获取服务列表 |
| `POST` | `/api/peakerr/orders` | 创建订单 |
| `GET` | `/api/peakerr/orders/:id` | 查询订单状态 |
| `GET` | `/api/peakerr/balance` | 获取账户余额 |

## 🛡️ 安全配置

### CORS 策略

- 生产环境只允许配置的域名访问
- 支持预检请求和凭据传递
- 可配置多个允许的源

### API 密钥保护

- Peakerr API 密钥仅在服务器端配置
- 前端无需访问任何敏感信息
- 支持 API 密钥轮换

## 📈 监控和日志

### 日志配置

```bash
# 开发环境：详细日志
NODE_ENV=development

# 生产环境：结构化日志
NODE_ENV=production
```

### 监控建议

- 配置健康检查监控
- 设置错误率告警
- 监控 API 响应时间
- 跟踪 Peakerr API 调用频率

## 🔄 前端配置

### 更新前端 API 基础 URL

```typescript
// src/lib/api.ts
const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://your-proxy-domain.com/api'
  : 'http://localhost:3300/api';
```

### 环境变量

```bash
# .env.production
VITE_API_BASE_URL=https://your-proxy-domain.com/api

# .env.development  
VITE_API_BASE_URL=http://localhost:3300/api
```

## 🚨 故障排除

### 常见问题

1. **CORS 错误**
   - 检查 `ALLOWED_ORIGINS` 环境变量
   - 确认前端域名正确配置

2. **API 密钥错误**
   - 检查 `PEAKERR_API_KEY` 环境变量
   - 验证 Peakerr 账户状态

3. **健康检查失败**
   - 检查服务器状态和端口
   - 查看应用日志

### 日志查看

```bash
# Docker 日志
docker-compose logs -f proxy

# PM2 日志
pm2 logs smm-proxy

# Render/Railway 日志
# 在对应平台的控制台查看
```

## 📞 支持

如有问题，请：

1. 检查部署文档和配置
2. 查看服务日志和错误信息
3. 提交 GitHub Issue 并附上详细信息

---

🎉 **部署完成后，你的前端应用就可以通过代理服务器安全地访问 Peakerr API 了！**