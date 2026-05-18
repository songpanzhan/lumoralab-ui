import type { ComponentSchema } from '../../schema/types';

/**
 * `InvoicePreview` 组件的元数据 schema。
 *
 * 该文件只在 build 阶段被读取（用于生成 `dist/componentSchema.json`），
 * 不会被打包进 runtime bundle，也不会通过 `@lumoralab/ui` 导出。
 */
const schema: ComponentSchema = {
  name: 'InvoicePreview',
  kind: 'custom',
  description:
    '发票预览组件。以 antd Modal 形式展示一组发票数据，支持下拉切换发票、状态印章、金额大写转换。弹窗开关由父组件通过 ref 控制。',
  category: '业务组件',
  status: 'stable',
  props: [
    {
      name: 'data',
      type: 'InvoiceData[]',
      required: false,
      description: '要预览的发票数据数组。不传或为空数组时，弹窗内显示 Empty 占位。',
    },
  ],
  refMethods: [
    {
      name: 'open',
      signature: '() => void',
      description: '打开预览弹窗。',
    },
    {
      name: 'close',
      signature: '() => void',
      description: '关闭预览弹窗。',
    },
  ],
  typeDefs: {
    InvoiceData: `interface InvoiceData {
  invoiceIndex: number;
  buyerName: string;
  buyerTaxId: string;
  sellerName: string;
  sellerTaxId: string;
  invoiceStatus: '已开票' | '未开票' | '待开票';
  invoiceRemark: string;
  invoiceType: string;
  items: InvoiceItem[];
  totalTaxAmount: number;
  totalUnTaxAmount: number;
  totalAmount: number;
}`,
    InvoiceItem: `interface InvoiceItem {
  productName: string;
  spec?: string;
  unit?: string;
  quantity: number;
  unitPrice: number;
  unTaxAmount: number;
  taxRateNum: number;
  taxAmount: number;
  amount: number;
}`,
    InvoicePreviewRef: `interface InvoicePreviewRef {
  open: () => void;
  close: () => void;
}`,
  },
  examples: [
    {
      title: '基础用法',
      description: '通过 ref 控制弹窗开关，data 传入要展示的发票数组。',
      code: `import { useRef } from 'react';
import { Button } from 'antd';
import { InvoicePreview, type InvoicePreviewRef, type InvoiceData } from '@lumoralab/ui';

const mockData: InvoiceData[] = [
  {
    invoiceIndex: 1,
    buyerName: '某某科技有限公司',
    buyerTaxId: '91110000XXXXXXXXXX',
    sellerName: '甲方信息咨询有限公司',
    sellerTaxId: '91110000YYYYYYYYYY',
    invoiceStatus: '已开票',
    invoiceRemark: '',
    invoiceType: '增值税专用发票',
    items: [
      {
        productName: '咨询服务',
        quantity: 1,
        unitPrice: 1000,
        unTaxAmount: 1000,
        taxRateNum: 0.06,
        taxAmount: 60,
        amount: 1060,
      },
    ],
    totalUnTaxAmount: 1000,
    totalTaxAmount: 60,
    totalAmount: 1060,
  },
];

export default function Demo() {
  const previewRef = useRef<InvoicePreviewRef>(null);
  return (
    <>
      <Button onClick={() => previewRef.current?.open()}>查看发票</Button>
      <InvoicePreview ref={previewRef} data={mockData} />
    </>
  );
}`,
    },
  ],
  notes: [
    '组件本身不渲染触发按钮，弹窗开关完全由父组件通过 ref.current.open() / close() 控制。',
    '依赖 antd 的 Modal / Select / Empty，需要在应用顶层接入 antd 主题与样式。',
    'data 为数组：若长度 > 1，弹窗顶部会出现下拉选择器用于切换。',
    '金额大写部分由组件内部根据 totalAmount 自动转换，无需传入。',
  ],
};

export default schema;
