# UP1.my 超級流量 Frontend 使用说明

本文档提供了项目的详细使用指南，包括如何扩展功能、添加新组件、以及常见问题的解决方案。

## 目录

- [1. 如何新增一个 KPI 卡片](#1-如何新增一个-kpi-卡片)
- [2. 如何在 DataTable 接入新字段](#2-如何在-datatable-接入新字段)
- [3. 错误定位与修复说明](#3-错误定位与修复说明)
- [4. 组件开发指南](#4-组件开发指南)
- [5. 数据获取与降级策略](#5-数据获取与降级策略)

## 1. 如何新增一个 KPI 卡片

### 步骤 1: 添加数据接口

在 `src/hooks/useFetch.ts` 的 `MOCK_DATA` 中添加新的 Mock 数据：

```typescript
const MOCK_DATA = {
  // 现有数据...
  "/api/stats/new-metric": {
    value: 1234,
    growth: 15.6,
    // 其他需要的字段
  },
};
```

### 步骤 2: 在 Dashboard 页面添加数据获取

在 `src/pages/dashboard.tsx` 中添加新的 useFetch Hook：

```typescript
const {
  data: newMetric,
  loading: newMetricLoading,
  error: newMetricError,
  retry: retryNewMetric,
} = useFetch<{value: number; growth: number}>("/api/stats/new-metric");
```

### 步骤 3: 添加 KpiCard 组件

在 Dashboard 页面的 KPI 卡片区域添加新卡片：

```tsx
<KpiCard
  title="新指标"
  value={newMetric?.value || 0}
  format="number" // 或 "currency" | "percentage"
  icon={YourIcon} // 从 lucide-react 导入
  iconColor="text-purple-400"
  loading={newMetricLoading}
  trend={newMetric?.growth > 0 ? "up" : "down"}
  change={newMetric?.growth || 0}
  changeLabel="较昨日"
/>
```

### 步骤 4: 添加错误处理

如果需要单独的错误处理，可以在 `statsError` 检查中添加：

```tsx
{statsError || newMetricError ? (
  <EmptyState
    type="error"
    title="统计数据加载失败"
    description={statsError || newMetricError}
    action={{
      label: "重试",
      onClick: statsError ? retryStats : retryNewMetric,
    }}
  />
) : (
  // 正常的 KPI 卡片...
)}
```

## 2. 如何在 DataTable 接入新字段

### 步骤 1: 更新数据类型

在 `src/pages/dashboard.tsx` 中更新数据接口类型：

```typescript
interface Order {
  id: string;
  customer: string;
  service: string;
  amount: number;
  status: "completed" | "processing" | "pending" | "failed";
  createdAt: string;
  // 新增字段
  newField: string;
  priority?: "high" | "medium" | "low";
}
```

### 步骤 2: 更新 Mock 数据

在 `src/hooks/useFetch.ts` 的 `MOCK_DATA` 中添加新字段：

```typescript
"/api/orders/recent": [
  {
    id: "ORD-001",
    customer: "张三",
    service: "Instagram 粉丝",
    amount: 299.00,
    status: "completed",
    createdAt: "2025-01-15T10:30:00Z",
    // 新增字段
    newField: "新值",
    priority: "high",
  },
  // 其他订单...
],
```

### 步骤 3: 添加新列定义

在 Dashboard 页面的 `orderColumns` 数组中添加新列：

```typescript
const orderColumns: Column<Order>[] = [
  // 现有列...
  {
    key: "newField",
    title: "新字段",
    width: "150px",
    render: (value, record) => (
      <span className="text-sm text-foreground">
        {value}
      </span>
    ),
  },
  {
    key: "priority",
    title: "优先级",
    width: "100px",
    render: (value) => {
      const colors = {
        high: "text-red-400 bg-red-400/10",
        medium: "text-yellow-400 bg-yellow-400/10",
        low: "text-green-400 bg-green-400/10",
      };
      return (
        <span className={`px-2 py-1 rounded text-xs ${colors[value] || colors.low}`}>
          {value === "high" ? "高" : value === "medium" ? "中" : "低"}
        </span>
      );
    },
  },
];
```

### 步骤 4: 移动端适配 (可选)

如果新字段需要在移动端显示，DataTable 组件会自动处理。如需自定义移动端显示，可以修改 `DataTable.tsx` 组件。

## 3. 错误定位与修复说明

### 3.1 Tailwind CSS @theme 报警

**问题**: VSCode 显示 `@theme` 相关的警告或错误

**原因**: VSCode 的 CSS 插件不识别 Tailwind v4 的新语法

**解决方案**:
1. 确保 `.vscode/settings.json` 文件存在并包含正确配置：

```json
{
  "css.lint.unknownAtRules": "ignore",
  "css.lint.invalidAtDirectives": false,
  "tailwindCSS.experimental.classRegex": [
    ["clsx\\(([^)]*)\\)", "\"([^\"]*)\""],
    ["cn\\(([^)]*)\\)", "\"([^\"]*)\""],
    ["cva\\(([^)]*)\\)", "[\"'`]([^\"'`]*).*?[\"'`]"]
  ]
}
```

2. 重启 VSCode 或重新加载窗口（Ctrl+Shift+P → "Developer: Reload Window"）

**不要回退到 Tailwind v3**: 项目已配置为使用 Tailwind v4，回退会导致更多问题。

### 3.2 API 代理 502 错误

**问题**: 访问 `/api/*` 路径返回 502 Bad Gateway

**原因**: 后端服务未启动或端口不匹配

**排查步骤**:
1. 检查后端服务是否在 `http://localhost:3100` 运行
2. 验证 `vite.config.ts` 中的代理配置：

```typescript
export default defineConfig({
  // ...
  server: {
    port: 5173,
    proxy: {
      "/api": { 
        target: "http://localhost:3100", 
        changeOrigin: true 
      }
    }
  },
});
```

3. 确认后端 API 路径是否正确（如 `/api/health`、`/api/auth/session`）

**解决方案**:
- 启动后端服务
- 或修改 `target` 为正确的后端地址
- 或在开发中依赖 Mock 数据进行前端开发

### 3.3 构建错误

**问题**: `npm run build` 失败

**常见原因及解决方案**:

1. **TypeScript 类型错误**:
   ```bash
   # 检查类型错误
   npx tsc --noEmit
   ```
   
2. **依赖缺失**:
   ```bash
   # 重新安装依赖
   rm -rf node_modules package-lock.json
   npm install
   ```

3. **PostCSS 配置错误**:
   确保 `postcss.config.js` 格式正确：
   ```javascript
   module.exports = {
     plugins: {
       "@tailwindcss/postcss": {}
     }
   };
   ```

### 3.4 运行时错误

**问题**: 页面白屏或控制台报错

**排查步骤**:
1. 检查浏览器控制台的错误信息
2. 确认所有导入路径正确
3. 验证组件 props 类型匹配
4. 检查 React hooks 使用是否正确

**常见错误**:
- `Cannot read property of undefined`: 检查数据结构和可选链操作符使用
- `Hook rules`: 确保 hooks 只在组件顶层调用
- `Module not found`: 检查导入路径和文件名

## 4. 组件开发指南

### 4.1 创建新的 UI 组件

1. 在 `src/components/ui/` 下创建新组件文件
2. 使用 TypeScript 定义 props 接口
3. 添加 Framer Motion 动画效果
4. 支持深色玻璃风格主题
5. 在 `src/components/ui/index.ts` 中导出

示例组件结构：

```tsx
import React from "react";
import { motion } from "framer-motion";
import { cn } from "../../lib/utils";

interface MyComponentProps {
  children: React.ReactNode;
  variant?: "default" | "primary" | "ghost";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export const MyComponent: React.FC<MyComponentProps> = ({
  children,
  variant = "default",
  size = "md",
  className,
}) => {
  return (
    <motion.div
      className={cn(
        // 基础样式
        "relative border border-white/10 backdrop-blur-sm",
        // 变体样式
        {
          "bg-card": variant === "default",
          "bg-primary": variant === "primary",
          "bg-transparent": variant === "ghost",
        },
        // 尺寸样式
        {
          "p-2 text-sm": size === "sm",
          "p-4 text-base": size === "md",
          "p-6 text-lg": size === "lg",
        },
        className
      )}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  );
};
```

### 4.2 页面组件开发

1. 在 `src/pages/` 下创建页面文件
2. 使用 `useFetch` Hook 获取数据
3. 添加加载状态和错误处理
4. 使用 UI 组件库构建界面
5. 添加页面级动画效果

## 5. 数据获取与降级策略

### 5.1 使用 useFetch Hook

```tsx
const {
  data,
  loading,
  error,
  retry,
  mutate
} = useFetch<DataType>("/api/endpoint", {
  timeout: 10000,        // 超时时间
  retries: 2,           // 重试次数
  mockData: fallbackData, // 自定义降级数据
  revalidateOnFocus: true, // 窗口焦点时重新验证
  dependencies: [param]   // 依赖变化时重新请求
});
```

### 5.2 错误处理模式

```tsx
{loading && <SkeletonCard />}
{error && (
  <EmptyState
    type="error"
    title="数据加载失败"
    description={error}
    action={{
      label: "重试",
      onClick: retry,
    }}
  />
)}
{data && (
  // 正常渲染内容
)}
```

### 5.3 降级策略

当 API 不可用时，系统会自动：
1. 显示 Mock 数据
2. 在控制台记录警告
3. 在错误信息中说明使用离线数据
4. 提供重试按钮恢复在线数据

## 总结

通过本指南，您可以：
- 快速添加新的 KPI 指标和数据表格字段
- 有效诊断和解决常见开发问题
- 遵循项目架构进行功能扩展
- 利用降级策略确保用户体验

如有其他问题，请查看项目源码注释或联系开发团队。