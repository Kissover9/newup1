// CORS 配置 - src/middleware/cors.ts

import { CorsOptions } from 'cors';

// 允许的源地址
const allowedOrigins = [
  'http://localhost:5175',  // 本地开发前端
  'http://localhost:3000',  // 备用本地端口
  // 生产环境域名将通过环境变量配置
  ...(process.env.ALLOWED_ORIGINS?.split(',').map(origin => origin.trim()) || [])
];

export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    // 允许无 origin 的请求（如移动应用、Postman 等）
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    } else {
      return callback(new Error(`CORS 策略不允许访问来源：${origin}`), false);
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Origin',
    'X-Requested-With', 
    'Content-Type',
    'Accept',
    'Authorization',
    'Cache-Control'
  ],
  credentials: true, // 允许发送 cookies
  maxAge: 86400,    // 预检请求缓存 24 小时
  optionsSuccessStatus: 200 // 一些旧浏览器（IE11, 各种SmartTVs）在 204 上有问题
};

// 开发环境 CORS 配置（更宽松）
export const devCorsOptions: CorsOptions = {
  origin: true, // 开发环境允许所有来源
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: '*',
  credentials: true
};