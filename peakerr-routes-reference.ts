// Peakerr API 路由 - src/routes/peakerr.ts

import { Router, Request, Response } from 'express';
import axios from 'axios';

const router = Router();

// Peakerr API 配置
const PEAKERR_API_URL = process.env.PEAKERR_API_URL || 'https://peakerr.com/api/v2';
const PEAKERR_API_KEY = process.env.PEAKERR_API_KEY;

// API 密钥验证中间件
const validateApiKey = (req: Request, res: Response, next: any) => {
  if (!PEAKERR_API_KEY) {
    return res.status(500).json({
      error: 'Server Configuration Error',
      message: 'Peakerr API key not configured'
    });
  }
  next();
};

// 通用 Peakerr 请求处理器
const proxyToPeakerr = async (req: Request, res: Response, endpoint: string, method: 'GET' | 'POST' = 'POST') => {
  try {
    console.log(`📡 Proxying ${method} request to Peakerr:`, endpoint);
    console.log('📋 Request data:', req.body);

    const response = await axios({
      method,
      url: `${PEAKERR_API_URL}${endpoint}`,
      data: method === 'POST' ? {
        key: PEAKERR_API_KEY,
        ...req.body
      } : undefined,
      params: method === 'GET' ? {
        key: PEAKERR_API_KEY,
        ...req.query
      } : undefined,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'PostCraft-SMM-Proxy/1.0'
      },
      timeout: 30000 // 30秒超时
    });

    console.log('✅ Peakerr response:', response.data);
    res.json(response.data);
    
  } catch (error: any) {
    console.error('❌ Peakerr API Error:', error.message);
    
    if (error.response) {
      // Peakerr API 返回错误
      res.status(error.response.status).json({
        error: 'Peakerr API Error',
        message: error.response.data?.message || error.message,
        details: error.response.data
      });
    } else if (error.request) {
      // 请求发送失败
      res.status(503).json({
        error: 'Service Unavailable',
        message: 'Unable to connect to Peakerr API',
        details: 'Network or timeout error'
      });
    } else {
      // 其他错误
      res.status(500).json({
        error: 'Internal Server Error',
        message: error.message
      });
    }
  }
};

// 获取服务列表
router.post('/services', validateApiKey, async (req: Request, res: Response) => {
  await proxyToPeakerr(req, res, '/services');
});

// 创建订单
router.post('/orders', validateApiKey, async (req: Request, res: Response) => {
  await proxyToPeakerr(req, res, '/add');
});

// 查询订单状态
router.get('/orders/:orderId', validateApiKey, async (req: Request, res: Response) => {
  const { orderId } = req.params;
  req.query.order = orderId;
  await proxyToPeakerr(req, res, '/status', 'GET');
});

// 获取账户余额
router.get('/balance', validateApiKey, async (req: Request, res: Response) => {
  await proxyToPeakerr(req, res, '/balance', 'GET');
});

// 批量查询订单状态
router.post('/orders/batch', validateApiKey, async (req: Request, res: Response) => {
  await proxyToPeakerr(req, res, '/status');
});

// 取消订单（如果 Peakerr 支持）
router.delete('/orders/:orderId', validateApiKey, async (req: Request, res: Response) => {
  const { orderId } = req.params;
  req.body.order = orderId;
  await proxyToPeakerr(req, res, '/cancel');
});

export { router as peakerrRoutes };