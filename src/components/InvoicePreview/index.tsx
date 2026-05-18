import { useState, useMemo, useImperativeHandle, forwardRef, useCallback } from 'react';
import { Modal, Select, Empty } from 'antd';

import type { InvoiceData, InvoiceItem, InvoicePreviewProps, InvoicePreviewRef } from './types';

export type { InvoiceData, InvoiceItem, InvoicePreviewProps, InvoicePreviewRef } from './types';

const STAMP_STARS = [
  { key: 't1', style: { left: 36, top: 9 } },
  { key: 't2', style: { left: 43, top: 10 } },
  { key: 't3', style: { left: 50, top: 13 } },
  { key: 't4', style: { left: 29, top: 10 } },
  { key: 't5', style: { left: 23, top: 13 } },
  { key: 'b1', style: { left: 36, bottom: 9 } },
  { key: 'b2', style: { left: 43, bottom: 10 } },
  { key: 'b3', style: { left: 50, bottom: 13 } },
  { key: 'b4', style: { left: 29, bottom: 10 } },
  { key: 'b5', style: { left: 23, bottom: 13 } },
];

const STATUS_COLORS: Record<string, { border: string; text: string }> = {
  '已开票': { border: '#2DA653', text: '#2DA653' },
  '未开票': { border: '#ff4d4f', text: '#ff4d4f' },
  '待开票': { border: '#ff9326', text: '#ff9326' },
};

const getTagClass = (status: string) => {
  if (status === '已开票') return { background: 'rgba(45,166,83,0.9)', color: '#fff' };
  if (status === '未开票') return { background: '#FFF1E6', color: '#FF6E00' };
  return { background: '#FFF1E6', color: '#FF9326' };
};

const formatNumber = (num: number | undefined | null) => {
  if (num === undefined || num === null) return '';
  return num.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 8 });
};

const formatAmount = (num: number | undefined | null) => {
  if (num === undefined || num === null) return '0.00';
  return num.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const formatRate = (rate: number | undefined | null) => {
  if (rate === undefined || rate === null) return '';
  return (rate * 100).toFixed(0) + '%';
};

const numberToChinese = (num: number): string => {
  const digits = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'];
  const units = ['', '拾', '佰', '仟'];
  const bigUnits = ['', '万', '亿'];

  if (num === 0) return '零元整';

  const integerPart = Math.floor(num);
  const decimalPart = Math.round((num - integerPart) * 100);

  let result = '';

  if (integerPart > 0) {
    const intStr = integerPart.toString();
    let zeroFlag = false;

    for (let i = 0; i < intStr.length; i++) {
      const digit = parseInt(intStr[i]);
      const pos = intStr.length - 1 - i;
      const unitIdx = pos % 4;
      const bigUnitIdx = Math.floor(pos / 4);

      if (digit === 0) {
        if (!zeroFlag && i < intStr.length - 1) {
          zeroFlag = true;
          result += '零';
        }
      } else {
        if (zeroFlag) {
          zeroFlag = false;
        }
        result += digits[digit] + units[unitIdx];
      }

      if (digit !== 0 && bigUnitIdx > 0 && unitIdx === 0) {
        result = result.replace(/零+$/, '') + bigUnits[bigUnitIdx];
      }
    }

    result += '元';
  }

  if (decimalPart > 0) {
    const jiao = Math.floor(decimalPart / 10);
    const fen = decimalPart % 10;

    if (jiao > 0) {
      result += digits[jiao] + '角';
    }
    if (fen > 0) {
      result += digits[fen] + '分';
    }
  } else {
    result += '整';
  }

  return result;
};

const InvoicePreview = forwardRef<InvoicePreviewRef, InvoicePreviewProps>((props, ref) => {
  const { data = [] } = props;

  const [visible, setVisible] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<string>('全部');
  const [activeIndex, setActiveIndex] = useState(0);

  const hasInvoiced = useMemo(() => data.some(inv => inv.invoiceStatus === '已开票'), [data]);
  const hasUninvoiced = useMemo(() => data.some(inv => inv.invoiceStatus === '未开票'), [data]);
  const hasPendingInvoice = useMemo(() => data.some(inv => inv.invoiceStatus === '待开票'), [data]);

  const statusOptions = useMemo(() => {
    const options = ['全部'];
    if (hasInvoiced) options.push('已开票');
    if (hasUninvoiced) options.push('未开票');
    if (hasPendingInvoice) options.push('待开票');
    return options;
  }, [hasInvoiced, hasUninvoiced, hasPendingInvoice]);

  const filteredInvoices = useMemo(() => {
    if (selectedStatus === '全部') {
      return data;
    }
    return data.filter(inv => inv.invoiceStatus === selectedStatus);
  }, [data, selectedStatus]);

  const activeInvoice = useMemo(() => filteredInvoices[activeIndex] ?? null, [filteredInvoices, activeIndex]);

  const open = useCallback(() => {
    setSelectedStatus('全部');
    setActiveIndex(0);
    setVisible(true);
  }, []);

  const close = useCallback(() => {
    setVisible(false);
  }, []);

  useImperativeHandle(ref, () => ({
    open,
    close,
  }), [open, close]);

  const handleClose = useCallback(() => {
    setVisible(false);
  }, []);

  const handleStatusChange = (value: string) => {
    setSelectedStatus(value);
    setActiveIndex(0);
  };

  const stampColors = activeInvoice ? STATUS_COLORS[activeInvoice.invoiceStatus] : STATUS_COLORS['已开票'];

  return (
    <Modal
      open={visible}
      title={null}
      footer={null}
      width={1060}
      closable={false}
      wrapClassName="invoice-preview-modal"
      onCancel={handleClose}
    >
      <div className="bg-white rounded-xl border border-[#E0E0E0] h-[710px] flex flex-col overflow-hidden">
        <div className="h-[50px] px-5 flex items-center justify-between shrink-0">
          <span className="text-[#333] text-lg font-semibold">开票预览</span>
          <span
            className="text-[#999] text-2xl cursor-pointer leading-none hover:text-[#666]"
            onClick={handleClose}
          >
            ×
          </span>
        </div>
        <div className="h-px bg-[#EEE] w-full shrink-0" />

        <div className="flex-1 flex min-h-0">
          {data.length > 1 && (
            <aside className="w-[252px] px-3 py-4 flex flex-col gap-3 border-r border-[#EEE] shrink-0">
              <div className="flex items-center gap-2 h-8">
                <span className="text-[#666] text-[13px] font-medium shrink-0">开票状态</span>
                <Select
                  value={selectedStatus}
                  onChange={handleStatusChange}
                  options={statusOptions.map(opt => ({ label: opt, value: opt }))}
                  size="small"
                  className="flex-1"
                />
              </div>

              <div className="flex-1 overflow-y-auto flex flex-col gap-2">
                {filteredInvoices.map((invoice, idx) => (
                  <button
                    key={invoice.invoiceIndex}
                    type="button"
                    className="rounded-md p-3 flex flex-col gap-2.5 text-left transition-colors border border-transparent"
                    style={{
                      background: idx === activeIndex ? '#EBF2FE' : undefined,
                      borderColor: idx === activeIndex ? 'rgba(41,112,255,0.1)' : undefined,
                    }}
                    onClick={() => setActiveIndex(idx)}
                    onMouseEnter={(e) => { if (idx !== activeIndex) (e.currentTarget as HTMLElement).style.background = '#F5F7FA'; }}
                    onMouseLeave={(e) => { if (idx !== activeIndex) (e.currentTarget as HTMLElement).style.background = ''; }}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="text-[13px] font-medium"
                        style={{ color: idx === activeIndex ? '#2970FF' : '#666' }}
                      >
                        {idx + 1}
                      </span>
                      <span
                        className="flex-1 text-[13px] truncate"
                        style={{ color: idx === activeIndex ? '#2970FF' : '#333' }}
                      >
                        {invoice.invoiceType}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span
                        className="text-[11px] px-2 py-[3px] rounded-[3px]"
                        style={getTagClass(invoice.invoiceStatus)}
                      >
                        {invoice.invoiceStatus}
                      </span>
                      <span className="text-[#222] text-base font-semibold">
                        ¥ {formatAmount(invoice.totalAmount)}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </aside>
          )}

          {activeInvoice ? (
            <main className="flex-1 flex flex-col min-w-0">
              <div className="h-[100px] py-2.5 relative flex items-center justify-center shrink-0">
                <span className="text-[#8B2500] text-2xl font-bold">{activeInvoice.invoiceType}</span>
                <div
                  className="absolute right-[60px] top-[14px] w-20 h-20"
                  style={{ transform: 'rotate(25deg)' }}
                >
                  <div
                    className="absolute inset-0 rounded-full"
                    style={{ border: `4px solid ${stampColors.border}` }}
                  />
                  <div
                    className="absolute inset-[6px] rounded-full"
                    style={{ border: `1.5px solid ${stampColors.border}` }}
                  />
                  <span
                    className="absolute inset-0 flex items-center justify-center text-xl font-bold leading-none"
                    style={{ color: stampColors.text }}
                  >
                    {activeInvoice.invoiceStatus}
                  </span>
                  {STAMP_STARS.map((star) => (
                    <span
                      key={star.key}
                      className="absolute text-[8px] leading-none"
                      style={{ ...star.style, color: stampColors.text }}
                    >
                      ★
                    </span>
                  ))}
                </div>
              </div>

              <div className="px-5 flex-1 flex flex-col min-h-0">
                <div className="h-[108px] flex bg-[#F9F5F0] border border-[#8B2500] border-b-0 shrink-0">
                  <div className="w-[30px] shrink-0 flex items-center justify-center border-r border-[#8B2500] text-[#8B2500] text-xs font-medium" style={{ writingMode: 'vertical-rl' }}>
                    购买方信息
                  </div>
                  <div className="flex-1 min-w-0 px-4 py-2.5 flex flex-col justify-center gap-1.5 border-r border-[#8B2500]">
                    <p className="m-0 text-[#333] text-xs">名称：{activeInvoice.buyerName}</p>
                    <p className="m-0 text-[#333] text-xs">统一社会信用代码/纳税人识别号：{activeInvoice.buyerTaxId}</p>
                  </div>
                  <div className="w-[30px] shrink-0 flex items-center justify-center border-r border-[#8B2500] text-[#8B2500] text-xs font-medium" style={{ writingMode: 'vertical-rl' }}>
                    销售方信息
                  </div>
                  <div className="flex-1 min-w-0 px-4 py-2.5 flex flex-col justify-center gap-1.5">
                    <p className="m-0 text-[#333] text-xs">名称：{activeInvoice.sellerName}</p>
                    <p className="m-0 text-[#333] text-xs">统一社会信用代码/纳税人识别号：{activeInvoice.sellerTaxId}</p>
                  </div>
                </div>

                <div className="h-9 flex items-center bg-[#F9F5F0] border border-[#8B2500] shrink-0">
                  <div className="w-[30px] shrink-0 flex items-center justify-center text-[#8B2500] text-xs font-medium h-full border-r border-[#8B2500]">序号</div>
                  <div className="flex-1 min-w-0 flex items-center justify-center text-[#8B2500] text-xs font-medium h-full border-r border-[#8B2500]">项目名称</div>
                  <div className="w-[120px] shrink-0 flex items-center justify-center text-[#8B2500] text-xs font-medium h-full border-r border-[#8B2500]">规格型号</div>
                  <div className="w-[60px] shrink-0 flex items-center justify-center text-[#8B2500] text-xs font-medium h-full border-r border-[#8B2500]">单位</div>
                  <div className="w-[60px] shrink-0 flex items-center justify-center text-[#8B2500] text-xs font-medium h-full border-r border-[#8B2500]">数量</div>
                  <div className="w-[80px] shrink-0 flex items-center justify-center text-[#8B2500] text-xs font-medium h-full border-r border-[#8B2500]">单价</div>
                  <div className="w-[90px] shrink-0 flex items-center justify-center text-[#8B2500] text-xs font-medium h-full border-r border-[#8B2500]">金额</div>
                  <div className="w-[90px] shrink-0 flex items-center justify-center text-[#8B2500] text-xs font-medium h-full border-r border-[#8B2500]">税率/征收率</div>
                  <div className="w-[80px] shrink-0 flex items-center justify-center text-[#8B2500] text-xs font-medium h-full">税额</div>
                </div>

                <div className="flex-1 min-h-0 border-x border-[#8B2500] flex flex-col overflow-y-auto invoice-rows-scroll">
                  {activeInvoice.items.map((item: InvoiceItem, itemIndex: number) => (
                    <div
                      key={itemIndex}
                      className="flex-1 flex items-stretch min-h-[50px] border-b border-[#8B2500] last:border-b-0"
                    >
                      <div className="w-[30px] shrink-0 flex items-center justify-center self-stretch text-[#333] text-xs border-r border-[#8B2500]">{itemIndex + 1}</div>
                      <div className="flex-1 min-w-0 flex items-center justify-center self-stretch text-[#333] text-xs border-r border-[#8B2500] px-2 text-center">{item.productName}</div>
                      <div className="w-[120px] shrink-0 flex items-center justify-center self-stretch text-[#333] text-xs border-r border-[#8B2500]">{item.spec || ''}</div>
                      <div className="w-[60px] shrink-0 flex items-center justify-center self-stretch text-[#333] text-xs border-r border-[#8B2500]">{item.unit || ''}</div>
                      <div className="w-[60px] shrink-0 flex items-center justify-center self-stretch text-[#333] text-xs border-r border-[#8B2500]">{formatNumber(item.quantity)}</div>
                      <div className="w-[80px] shrink-0 flex items-center justify-center self-stretch text-[#333] text-xs border-r border-[#8B2500]">{formatNumber(item.unitPrice)}</div>
                      <div className="w-[90px] shrink-0 flex items-center justify-center self-stretch text-[#333] text-xs border-r border-[#8B2500]">{formatAmount(item.unTaxAmount)}</div>
                      <div className="w-[90px] shrink-0 flex items-center justify-center self-stretch text-[#333] text-xs border-r border-[#8B2500]">{formatRate(item.taxRateNum)}</div>
                      <div className="w-[80px] shrink-0 flex items-center justify-center self-stretch text-[#333] text-xs">{formatAmount(item.taxAmount)}</div>
                    </div>
                  ))}
                </div>

                <div className="h-9 flex items-center border border-[#8B2500] shrink-0">
                  <div className="flex-1 min-w-0 flex items-center justify-center text-[#8B2500] text-xs">合&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;计</div>
                  <div className="w-[90px] shrink-0 flex items-center justify-center text-[#333] text-xs font-medium">¥{formatAmount(activeInvoice.totalUnTaxAmount)}</div>
                  <div className="w-[90px] shrink-0" />
                  <div className="w-[80px] shrink-0 flex items-center justify-center text-[#333] text-xs font-medium">¥{formatAmount(activeInvoice.totalTaxAmount)}</div>
                </div>
              </div>

              <div className="px-5 shrink-0">
                <div className="flex items-center gap-2 px-3 py-2.5 border-x border-[#8B2500]">
                  <span className="text-[#8B2500] text-xs shrink-0">价税合计（大写）</span>
                  <span className="text-[#333] text-sm">⊗</span>
                  <span className="text-[#333] text-xs">{numberToChinese(activeInvoice.totalAmount)}</span>
                  <span className="text-[#333] text-xs font-medium ml-2">（小写）¥{formatAmount(activeInvoice.totalAmount)}</span>
                </div>
              </div>

              <div className="px-5 shrink-0">
                <div className="flex border border-[#8B2500] min-h-[92px]">
                  <div className="w-[30px] flex items-center justify-center self-stretch text-[#8B2500] text-xs border-r border-[#8B2500]" style={{ writingMode: 'vertical-rl' }}>
                    备注
                  </div>
                  <div className="flex-1 px-4 py-2.5 text-[#333] text-xs">{activeInvoice.invoiceRemark || ''}</div>
                </div>
              </div>

              <div className="h-[39px] py-3 px-5 border-t border-[#EEE] shrink-0">
                <span className="text-[#999] text-[11px]">开票人：（开票人为实际开票的员工）</span>
              </div>
            </main>
          ) : (
            <main className="flex-1 flex items-center justify-center">
              <Empty description="暂无发票数据" />
            </main>
          )}
        </div>
      </div>
    </Modal>
  );
});

InvoicePreview.displayName = 'InvoicePreview';

export default InvoicePreview;
