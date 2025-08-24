// PostCraft SMM Proxy Server
// 独立代理仓库主入口文件

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import dotenv from 'dotenv';

import { peakerrRoutes } from './routes/peakerr';
import { corsOptions } from './middleware/cors';

// 加载环境变量
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3300;

// 安全中间件
app.use(helmet());
app.use(compression());
app.use(morgan('combined'));

// CORS 配置
app.use(cors(corsOptions));

// 解析 JSON
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 健康检查端点
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    service: 'postcraft-smm-proxy',
    version: process.env.npm_package_version || '1.0.0'
  });
});

// API 路由
app.use('/api/peakerr', peakerrRoutes);

// 404 处理
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    message: `${req.method} ${req.originalUrl} is not supported`,
    availableEndpoints: [
      'GET /health',
      'POST /api/peakerr/services',
      'POST /api/peakerr/orders',
      'GET /api/peakerr/orders/:id',
      'GET /api/peakerr/balance'
    ]
  });
});

// 错误处理
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Server Error:', err);
  
  res.status(err.status || 500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`🚀 PostCraft SMM Proxy Server running on port ${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/health`);
  console.log(`🔗 Peakerr API: http://localhost:${PORT}/api/peakerr/*`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;