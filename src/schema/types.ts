/**
 * 组件 schema 的共享类型定义。
 *
 * 每个组件目录下都维护一个 `schema.ts`，导出一个 `ComponentSchema` 对象。
 * build 时由脚本汇总到 `dist/componentSchema.json`，供 MCP / 文档站 / AI 工具消费。
 *
 * 设计目标：
 *   - 让 AI 不用读源码就能知道"怎么用"，节省 token。
 *   - 与源码就近放置，重命名 / 删除组件时一并维护，不会忘。
 *   - 不在 runtime bundle 里：仅在 build 阶段被读取，不会进入 dist/index.js。
 */

/** 组件类别：自研 vs 直接透传第三方库。 */
export type ComponentKind = 'custom' | 're-export';

/** 透传组件的来源信息。 */
export interface ReExportSchema {
  /** 来源包名，例如 `'antd'`。 */
  from: string;
  /** 官方文档 URL。 */
  doc: string;
  /** 一句话补充说明，例如"未做包装，所有 props 同 antd Button"。 */
  note?: string;
}

/** 单个 prop 的描述。 */
export interface PropSchema {
  /** prop 名称。 */
  name: string;
  /** TS 类型字符串（直接展示给读者，不做解析）。例如 `'a4' | 'receipt'`。 */
  type: string;
  /** 是否必填。 */
  required: boolean;
  /** 默认值的字面量表示（可选）。例如 `'a4'`、`true`、`undefined`。 */
  defaultValue?: string;
  /** 一句话说明这个 prop 的用途。 */
  description: string;
}

/** forwardRef / useImperativeHandle 暴露的方法描述。 */
export interface RefMethodSchema {
  /** 方法名。 */
  name: string;
  /** 签名字符串。例如 `() => void`、`(id: string) => Promise<void>`。 */
  signature: string;
  /** 一句话说明这个方法做什么。 */
  description: string;
}

/** 用法示例。 */
export interface ExampleSchema {
  /** 示例标题，例如 "基础用法"、"通过 ref 控制"。 */
  title: string;
  /** 可选的补充说明。 */
  description?: string;
  /** 示例代码（建议是可直接复制运行的最小片段）。 */
  code: string;
}

/** 单个组件的完整元数据。 */
export interface ComponentSchema {
  /** 组件名（与 export 名一致，大小写敏感）。 */
  name: string;
  /** 组件类别：自研 `custom` / 透传 `re-export`。 */
  kind: ComponentKind;
  /** 一句话介绍组件是什么、解决什么问题。 */
  description: string;
  /** 分类标签，用于 AI / 文档站分组。例如 "业务组件"、"反馈"、"数据展示"。 */
  category?: string;
  /** 稳定性。默认 `stable`。 */
  status?: 'stable' | 'beta' | 'experimental' | 'deprecated';
  /** 透传来源（仅当 `kind === 're-export'` 时存在）。 */
  reExport?: ReExportSchema;
  /**
   * props 列表。无 props 的组件传空数组。
   *
   * 对于 re-export 组件：只列常用 props 即可，完整 props 请引导读者查 `reExport.doc`。
   */
  props: PropSchema[];
  /** forwardRef 暴露的方法（无则省略）。 */
  refMethods?: RefMethodSchema[];
  /**
   * 相关类型定义。键是类型名，值是类型字符串（保留 TS 语法即可）。
   * 用于把 `props.type` 里引用的复杂类型展开给 AI 看，避免它再读源码。
   */
  typeDefs?: Record<string, string>;
  /** 用法示例。至少给一个"基础用法"。 */
  examples: ExampleSchema[];
  /** 使用注意事项 / 易踩的坑（可选）。 */
  notes?: string[];
}
