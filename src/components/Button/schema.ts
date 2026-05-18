import type { ComponentSchema } from '../../schema/types';

/**
 * `Button` 的元数据 schema。
 *
 * 该组件直接透传自 antd@6 的 `Button`，未做任何包装，所有 props 与行为均与 antd 一致。
 * 这里只列出最常用的 props 供 AI 快速选型，完整 props 请查阅 antd 官方文档。
 */
const schema: ComponentSchema = {
  name: 'Button',
  kind: 're-export',
  description: '按钮组件，直接透传 antd@6 的 Button，所有 props 与 antd Button 完全一致。',
  category: '通用',
  status: 'stable',
  reExport: {
    from: 'antd',
    doc: 'https://ant.design/components/button',
    note: '未做任何包装，按 antd 文档使用即可。',
  },
  props: [
    {
      name: 'type',
      type: "'primary' | 'default' | 'dashed' | 'link' | 'text'",
      required: false,
      defaultValue: "'default'",
      description: '按钮样式类型。',
    },
    {
      name: 'size',
      type: "'large' | 'middle' | 'small'",
      required: false,
      defaultValue: "'middle'",
      description: '按钮尺寸。',
    },
    {
      name: 'danger',
      type: 'boolean',
      required: false,
      defaultValue: 'false',
      description: '是否为危险按钮（红色）。',
    },
    {
      name: 'disabled',
      type: 'boolean',
      required: false,
      defaultValue: 'false',
      description: '是否禁用。',
    },
    {
      name: 'loading',
      type: 'boolean | { delay?: number; icon?: React.ReactNode }',
      required: false,
      defaultValue: 'false',
      description: '是否处于加载状态。',
    },
    {
      name: 'icon',
      type: 'React.ReactNode',
      required: false,
      description: '按钮图标。',
    },
    {
      name: 'block',
      type: 'boolean',
      required: false,
      defaultValue: 'false',
      description: '是否将按钮宽度撑满父容器。',
    },
    {
      name: 'onClick',
      type: '(event: React.MouseEvent<HTMLElement>) => void',
      required: false,
      description: '点击回调。',
    },
  ],
  examples: [
    {
      title: '基础用法',
      code: `import { Button } from '@lumoralab/ui';

export default function Demo() {
  return (
    <>
      <Button type="primary" onClick={() => console.log('click')}>提交</Button>
      <Button>取消</Button>
      <Button danger>删除</Button>
    </>
  );
}`,
    },
  ],
  notes: [
    '完整 props（如 ghost、shape、href、target 等）请查阅 antd 官方文档。',
    '与 antd 版本强绑定：当前透传 antd@6.4.2，升级 antd 时请同步检查 break change。',
  ],
};

export default schema;
