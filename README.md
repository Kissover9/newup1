# UP1.my 超級流量 Frontend

基于 React 19、TypeScript 和 Tailwind CSS v4 的社交媒体管理平台前端项目。

## 技术栈

- **框架**: React 19.1.1 + TypeScript 5.9.2
- **构建工具**: Vite 7.1.3
- **样式**: Tailwind CSS 4.1.12
- **状态管理**: React Context API + 自定义 Hook
- **路由**: React Router DOM 6.30.1
- **国际化**: i18next + react-i18next
- **图表**: Recharts 2.15.4
- **动画**: Framer Motion
- **图标**: Lucide React

## 快速开始

### 环境要求

- Node.js 18.x 或更高版本
- npm 或 yarn

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

服务器将在 http://localhost:5175 启动，并自动配置代理：
- 前端: http://localhost:5175
- API 代理: http://localhost:5175/api → http://localhost:3200

### 构建生产版本

```bash
npm run build
```

### 预览构建结果

```bash
npm run preview
```

## 启动与联调自检

使用以下命令在 Windows PowerShell 中进行自检：

### 1. 检查前端服务状态

```powershell
# 检查前端页面是否正常响应
curl.exe -s -o NUL -w "%{http_code}`n" http://localhost:5175/

# 期望结果: 200
```

### 2. 检查 API 代理状态

```powershell
# 检查API代理是否正常
curl.exe -s -o NUL -w "%{http_code}`n" http://localhost:5175/api/health

# 期望结果: 200 (如果后端正常) 或 502 (如果后端未启动)
```

### 3. 检查认证会话状态

```powershell
# 检查认证会话是否正常
curl.exe -s http://localhost:5175/api/auth/session

# 期望结果: 会话信息的JSON响应 或 空对象（未登录）
```

### 4. 获取 API 响应内容

```powershell
# 查看API实际响应内容
curl.exe -s http://localhost:5175/api/health

# 期望结果: 后端健康检查的JSON响应 或 502 Bad Gateway错误
```

### 常见问题排查

**前端返回 000 或无响应**:
- 确认 `npm run dev` 已启动且无错误
- 检查端口 5175 是否被占用
- 查看控制台是否有构建错误

**API 代理返回 502**:
- 确认后端服务在 http://localhost:3200 正常运行
- 检查 vite.config.ts 中的代理配置
- 确认后端 /api/health 端点存在

**Tailwind 样式不生效**:
- 确认 postcss.config.js 配置正确
- 检查 src/index.css 是否正确导入
- 验证 @tailwindcss/postcss 插件已安装

## 项目结构

```
src/
├── components/          # 可复用组件
│   ├── layout/         # 布局组件
│   └── shared/         # 共享组件
├── context/            # React Context
├── hooks/              # 自定义 Hook
├── i18n/               # 国际化配置
├── lib/                # 工具库
├── pages/              # 页面组件
├── App.tsx             # 主应用组件
├── index.css           # 全局样式
├── main.tsx            # 应用入口
└── types.ts            # 类型定义
```

## 开发规范

- 使用 TypeScript 进行类型检查
- 遵循组件化开发原则
- 使用自定义 Hook 封装可复用逻辑
- 支持国际化和主题切换
- 响应式设计适配移动端

## 部署

项目构建后生成的静态文件可部署到任何支持静态托管的平台：

- Vercel
- Netlify
- GitHub Pages
- Nginx
- Apache

确保配置正确的 API 代理或修改 API 基础 URL 以适应生产环境。

## 🔗 代理服务器配合使用

### 独立代理仓库

本项目配合独立的 `up1my-traffic-proxy` 代理服务器使用，实现前后端分离部署：

- **代理仓库**: [up1my-traffic-proxy](https://github.com/your-org/up1my-traffic-proxy)
- **作用**: 安全代理 Peakerr API，处理 CORS 和 API 密钥
- **部署**: 支持 Render、Railway、VPS、Vercel 等平台

### 配置步骤

1. **部署代理服务器**
   ```bash
   # 克隆代理仓库
   git clone https://github.com/your-org/up1my-traffic-proxy.git
   
   # 按照代理仓库的 README 进行部署
   ```

2. **配置前端环境变量**
   ```bash
   # .env.production
   VITE_API_BASE_URL=https://your-proxy-domain.com/api
   
   # .env.development
   VITE_API_BASE_URL=http://localhost:3300/api
   ```

3. **更新 API 配置**
   ```typescript
   // src/lib/api.ts
   const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3300/api';
   ```

### 开发环境联调

```bash
# 1. 启动代理服务器（端口 3300）
cd up1my-traffic-proxy
npm run dev

# 2. 启动前端开发服务器（端口 5175）
cd up1my-traffic-frontend  
npm run dev
```

### 生产环境部署

- **前端**: 纯静态资源，可部署到 CDN、Vercel、Netlify 等
- **代理**: 独立部署到 Render、Railway、VPS 等支持 Node.js 的平台
- **优势**: 前端无秘密信息，代理服务器集中处理 API 安全