# ts-mocker

一个基于 TypeScript 接口自动生成 MSW (Mock Service Worker) mock 代码的工具库。

## 特性

- ✨ **自动解析**：直接读取 TS 接口文件，提取类型定义。
- 🎲 **智能 Mock**：根据类型推断合理的默认值（字符串、数字、布尔值、日期、数组等）。
- 🛠️ **MSW 集成**：自动生成符合 MSW v2 规范的 request handlers。
- 💻 **双重接口**：支持命令行 (CLI) 和 编程 API 使用。

## 安装

```bash
npm install ts-mocker -D
```

## 使用方法

### CLI 命令行

```bash
npx ts-mocker -i ./src/types/api.ts -o ./src/mocks -u /api/users -m GET --init-browser
```

**参数说明：**
- `-i, --input`: 输入的 TypeScript 接口文件路径。
- `-o, --output`: 输出的 mock 文件目录。
- `-u, --url`: (可选) Mock 接口的 URL 路径，默认为 `/api/data`。
- `-m, --method`: (可选) HTTP 方法 (GET, POST 等)，默认为 `GET`。
- `--init-browser`: (可选) 自动生成 `browser.ts`，用于浏览器端 MSW 初始化。

## 浏览器端集成 (DX 优化)

为了方便前端工程师使用，建议使用 `--init-browser` 参数。它会生成一个 `browser.ts` 文件，包含以下内容：

1. **自动聚合**：自动导入并汇总所有生成的 handlers。
2. **初始化逻辑**：提供 `enableMocking` 函数，自动判断环境并开启 Service Worker。

### 使用示例 (React/Vue/Vite)

在你的应用入口文件（如 `main.tsx` 或 `main.ts`）中按如下方式集成：

```typescript
import { enableMocking } from './mocks/browser';

enableMocking().then(() => {
  // 只有在 mocking 准备好后（或环境不匹配跳过后）才渲染应用
  renderApp();
});
```

## 核心原理

1. **类型解析**：使用 `ts-morph` 解析 TypeScript 抽象语法树 (AST)，提取接口和类型的属性信息。
2. **数据生成**：根据属性的类型（如 `string`, `number`）生成相应的 Mock 随机数据。
3. **Handler 构建**：将 Mock 数据填充到 MSW 的 `http.get` 或 `http.post` 模板中，生成完整的代码字符串。

## 示例

输入接口：
```typescript
export interface User {
  id: number;
  name: string;
}
```

生成的 MSW 代码：
```typescript
import { http, HttpResponse } from "msw";

export const UserHandler = http.get('/api/user', () => {
  return HttpResponse.json({
    "id": 0,
    "name": "sample-string"
  });
});

export const handlers = [
  UserHandler
];
```
