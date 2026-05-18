import type { ComponentSchema } from '../../schema/types';

/**
 * `Input` 的元数据 schema。
 *
 * 该组件直接透传自 antd@6 的 `Input`，未做任何包装，所有 props 与行为均与 antd 一致。
 * 这里只列出最常用的 props 供 AI 快速选型，完整 props 请查阅 antd 官方文档。
 */
const schema: ComponentSchema = {
  name: 'Input',
  kind: 're-export',
  description: '输入框组件，直接透传 antd@6 的 Input，所有 props 与 antd Input 完全一致。',
  category: '数据录入',
  status: 'stable',
  reExport: {
    from: 'antd',
    doc: 'https://ant.design/components/input',
    note: '未做任何包装，按 antd 文档使用即可。Input.TextArea / Input.Search / Input.Password 等子组件需要通过 antd 直接引入。',
  },
  props: [
    {
      name: 'value',
      type: 'string',
      required: false,
      description: '受控值。',
    },
    {
      name: 'defaultValue',
      type: 'string',
      required: false,
      description: '非受控初始值。',
    },
    {
      name: 'placeholder',
      type: 'string',
      required: false,
      description: '占位提示文本。',
    },
    {
      name: 'size',
      type: "'large' | 'middle' | 'small'",
      required: false,
      defaultValue: "'middle'",
      description: '输入框尺寸。',
    },
    {
      name: 'disabled',
      type: 'boolean',
      required: false,
      defaultValue: 'false',
      description: '是否禁用。',
    },
    {
      name: 'allowClear',
      type: 'boolean | { clearIcon: React.ReactNode }',
      required: false,
      defaultValue: 'false',
      description: '是否显示清除按钮。',
    },
    {
      name: 'maxLength',
      type: 'number',
      required: false,
      description: '最大输入长度。',
    },
    {
      name: 'prefix',
      type: 'React.ReactNode',
      required: false,
      description: '输入框前缀图标 / 内容。',
    },
    {
      name: 'suffix',
      type: 'React.ReactNode',
      required: false,
      description: '输入框后缀图标 / 内容。',
    },
    {
      name: 'onChange',
      type: '(e: React.ChangeEvent<HTMLInputElement>) => void',
      required: false,
      description: '值变化回调。',
    },
    {
      name: 'onPressEnter',
      type: '(e: React.KeyboardEvent<HTMLInputElement>) => void',
      required: false,
      description: '回车键按下回调。',
    },
  ],
  examples: [
    {
      title: '基础用法',
      code: `import { useState } from 'react';
import { Input } from '@lumoralab/ui';

export default function Demo() {
  const [value, setValue] = useState('');
  return (
    <Input
      placeholder="请输入内容"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      allowClear
    />
  );
}`,
    },
  ],
  notes: [
    '完整 props（如 status、variant、addonBefore / addonAfter 等）请查阅 antd 官方文档。',
    'Input.TextArea / Input.Search / Input.Password / Input.OTP 等子组件未在 @lumoralab/ui 导出，需要从 antd 直接引入。',
    '与 antd 版本强绑定：当前透传 antd@6.4.2，升级 antd 时请同步检查 break change。',
  ],
};

export default schema;
