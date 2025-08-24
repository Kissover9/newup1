// PostCraft SMM Proxy Server
// src/index.ts - 主入口：加载中间件、注册路由、错误兜底

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { v4 as uuidv4 } from 'uuid';

import { config } from './config/env';
import { corsOptions } from './middleware/cors';
import { errorHandler, notFoundHandler } from './middleware/errors';
import { rateLimiter } from './middleware/rateLimit';
import { peakerrRoutes } from './routes/peakerr';

const app = express();
const PORT = config.PORT;

// 添加请求 ID 中间件
app.use((req, res, next) => {
  req.headers['x-request-id'] = req.headers['x-request-id'] || uuidv4();
  res.setHeader('x-request-id', req.headers['x-request-id']);
  next();
});

// 安全中间件
app.use(helmet({
  contentSecurityPolicy: false, // 代理服务不需要CSP
  crossOriginEmbedderPolicy: false
}));

// 压缩中间件
app.use(compression());

// 日志中间件
app.use(morgan(':remote-addr - :remote-user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent" :response-time ms - :req[x-request-id]'));

// CORS 配置
app.use(cors(corsOptions));

// 限流中间件
app.use(rateLimiter);

// 解析 JSON
app.use(express.json({ 
  limit: '1mb',
  type: ['application/json', 'text/plain']
}));
app.use(express.urlencoded({ 
  extended: true, 
  limit: '1mb' 
}));

// 健康检查端点
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    status: 'healthy',
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    service: 'postcraft-smm-proxy',
    version: '1.0.0',
    node_version: process.version
  });
});

// Ping 端点
app.get('/api/ping', (req, res) => {
  res.json({
    ok: true,
    pong: true,
    timestamp: new Date().toISOString()
  });
});

// API 路由
app.use('/api/peakerr', peakerrRoutes);

// 404 处理
app.use('*', notFoundHandler);

// 错误处理
app.use(errorHandler);

// 启动服务器
const server = app.listen(PORT, () => {
  console.log(`🚀 PostCraft SMM Proxy Server running on port ${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🔗 Peakerr API: http://localhost:${PORT}/api/peakerr/*`);
  console.log(`🌍 Environment: ${config.NODE_ENV}`);
  console.log(`🔒 CORS Origins: ${config.CORS_ORIGIN}`);
});

// 优雅关闭
process.on('SIGTERM', () => {
  console.log('🔄 SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('✅ Process terminated');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('🔄 SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('✅ Process terminated');
    process.exit(0);
  });
});

export default app;