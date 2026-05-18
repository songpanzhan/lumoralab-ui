/**
 * 汇总组件 schema 的 build 脚本。
 *
 * 工作流程：
 *   1. 扫描 `src/components/<Name>/schema.ts`，动态 import 默认导出
 *   2. 合并 package.json 摘要、README、扫描结果
 *   3. 写出 `dist/componentSchema.json`
 *
 * 该 JSON 既会随 npm 包发布（通过 package.json `files` + `exports`），
 * 也会被 MCP / 文档站 / AI 工具读取，作为"AI 友好的组件库描述"。
 *
 * 运行：`tsx scripts/build-schema.ts`
 */

import { promises as fs } from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { ComponentSchema } from '../src/schema/types';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(HERE, '..');
const SRC_COMPONENTS = path.join(PKG_ROOT, 'src', 'components');
const DIST_DIR = path.join(PKG_ROOT, 'dist');
const OUT_FILE = path.join(DIST_DIR, 'componentSchema.json');

interface SchemaBundle {
  /** 包名，例如 `@lumoralab/ui`。 */
  package: string;
  /** 包版本。 */
  version: string;
  /** 框架，例如 `react`。 */
  framework: 'react';
  /** 生成时间（ISO 字符串），方便排查"我读到的 schema 是不是最新的"。 */
  generatedAt: string;
  /** 安装命令。 */
  install: string;
  /** peerDependencies 原样透传。 */
  peerDependencies: Record<string, string>;
  /** README 全文（可能为 null）。 */
  readme: string | null;
  /** 组件 schema 列表，按 name 排序。 */
  components: ComponentSchema[];
}

async function readJson(file: string): Promise<any> {
  const raw = await fs.readFile(file, 'utf8');
  return JSON.parse(raw);
}

async function readTextOrNull(file: string): Promise<string | null> {
  try {
    return await fs.readFile(file, 'utf8');
  } catch {
    return null;
  }
}

/** 扫描 src/components/<Name>/schema.ts 并动态 import 默认导出。 */
async function loadAllSchemas(): Promise<ComponentSchema[]> {
  const entries = await fs.readdir(SRC_COMPONENTS, { withFileTypes: true });
  const schemas: ComponentSchema[] = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const schemaPath = path.join(SRC_COMPONENTS, entry.name, 'schema.ts');
    try {
      await fs.access(schemaPath);
    } catch {
      // 没有 schema.ts 的目录直接跳过，不阻塞构建
      console.warn(`[build-schema] 跳过 ${entry.name}：缺少 schema.ts`);
      continue;
    }

    // 动态 import：tsx 运行时会把 TS 编译成 ESM，type-only import 自动 elide
    const mod = (await import(pathToFileURL(schemaPath).href)) as { default?: ComponentSchema };
    const schema = mod.default;
    if (!schema || typeof schema !== 'object') {
      throw new Error(`[build-schema] ${entry.name}/schema.ts 必须 \`export default\` 一个 ComponentSchema 对象。`);
    }
    if (!schema.name) {
      throw new Error(`[build-schema] ${entry.name}/schema.ts 的 schema.name 为空。`);
    }
    schemas.push(schema);
  }

  // 按 name 排序，输出稳定
  schemas.sort((a, b) => a.name.localeCompare(b.name));
  return schemas;
}

async function main() {
  const pkg = await readJson(path.join(PKG_ROOT, 'package.json'));
  const readme = await readTextOrNull(path.join(PKG_ROOT, 'README.md'));
  const components = await loadAllSchemas();

  const bundle: SchemaBundle = {
    package: pkg.name,
    version: pkg.version,
    framework: 'react',
    generatedAt: new Date().toISOString(),
    install: `pnpm add ${pkg.name} antd react react-dom`,
    peerDependencies: pkg.peerDependencies ?? {},
    readme,
    components,
  };

  await fs.mkdir(DIST_DIR, { recursive: true });
  await fs.writeFile(OUT_FILE, JSON.stringify(bundle, null, 2), 'utf8');

  console.log(`[build-schema] 已写出 ${path.relative(PKG_ROOT, OUT_FILE)}（${components.length} 个组件）`);
}

main().catch((err) => {
  console.error('[build-schema] 失败：', err);
  process.exit(1);
});
