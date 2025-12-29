# msw-mocker-gen

一个强大的、基于 TypeScript 定义自动生成 MSW (Mock Service Worker) 代码的工具。

## ✨ 特性

- 🚀 **多维度解析**：
  - **接口与类型**：解析 `interface` 和 `type` 定义。
  - **函数与类**：支持 `async function` 和 `class` 方法，启发式识别 URL 和 HTTP 方法。
- 🎲 **智能 Mock 数据**：
  - **自动推断**：支持原始类型、对象、数组、联合类型。
  - **JSDoc 引导**：支持使用 `@example` 或 `@default` 指导 Mock 值生成。
  - **高度可配**：支持全局默认值（`globalMock`）和属性级覆盖（`overrides`）。
- 🛠️ **完善的配置系统**：
  - 支持 `msw-mocker.config.ts` 配置文件。
  - 支持多入口批量处理，且每个入口可拥有独立配置。
- 💻 **开发者体验 (DX)**：
  - 提供 CLI 和编程 API。
  - 一键集成浏览器端 Mock 环境（`--init-browser`）。

## 📦 安装

```bash
npm install msw-mocker-gen -D
```

## 🚀 快速开始

### CLI 使用

```bash
npx msw-mocker-gen -i ./src/api.ts -o ./src/mocks --init-browser
```

**参数说明：**
- `-i, --input`: 输入文件路径。
- `-o, --output`: 输出目录，默认 `./generated`。
- `-c, --config`: 配置文件路径。
- `-u, --url` / `-m, --method`: 手动指定接口路径和方法（仅针对接口定义生效）。
- `--init-browser`: 自动生成浏览器端初始化脚本 `browser.ts`。

---

## 🛠️ 配置文件 (`msw-mocker.config.ts`)

在项目根目录创建配置文件，可以更精细地控制 Mock 生成行为：

```typescript
import { Config } from 'msw-mocker-gen';

const config: Config = {
  // 多入口配置
  inputs: [
    'src/api/user.ts',
    { 
      path: 'src/api/product.ts', 
      overrides: { 'price': () => Math.random() * 100 } // 每个入口独立的局部配置
    }
  ],
  outputDir: './src/mocks/generated',
  // 全局 Mock 默认值
  globalMock: {
    'string': 'custom-default',
    'number': 0,
    'Date': () => new Date().toISOString()
  },
  // 属性名匹配覆盖
  overrides: {
    'email': 'test@example.com',
    'id': () => `id_${Math.random().toString(36).slice(2)}`
  },
  initBrowser: true
};

export default config;
```

---

## 💡 进阶功能

### 1. JSDoc 注释引导
无需配置，直接在 TS 定义中通过注释指定 Mock 数据：

```typescript
export interface User {
    /** @example "Antigravity" */
    name: string;
    /** @default 25 */
    age: number;
}
```

### 2. 函数与 Service 类解析
工具能自动识别导出函数中的 `fetch` 或 `axios` 调用，并尝试提取 URL：

```typescript
// 工具会自动识别 URL: /api/v1/user 和 Method: GET
export async function getUser(id: string): Promise<User> {
  return fetch(`/api/v1/user?id=${id}`).then(res => res.json());
}

// 同时也支持 Service 类
export class ProductService {
  async getProduct(id: string) {
    return axios.get(`/api/product/${id}`);
  }
}
```

---

## 🌐 浏览器端集成

使用 `--init-browser` 或在配置中开启 `initBrowser` 后，会在输出目录生成 `browser.ts`。

在应用入口（如 `main.tsx`）中简单的引入即可开启 Mock：

```typescript
import { enableMocking } from './mocks/generated/browser';

enableMocking().then(() => {
  renderApp();
});
```

---

## 📄 许可证

MIT
