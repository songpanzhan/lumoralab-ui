export interface InvoiceItem {
  productName: string
  spec?: string
  unit?: string
  quantity: number
  unitPrice: number
  unTaxAmount: number
  taxRateNum: number
  taxAmount: number
  amount: number
}

export interface InvoiceData {
  invoiceIndex: number
  buyerName: string
  buyerTaxId: string
  sellerName: string
  sellerTaxId: string
  invoiceStatus: '已开票' | '未开票' | '待开票'
  invoiceRemark: string
  invoiceType: string
  items: InvoiceItem[]
  totalTaxAmount: number
  totalUnTaxAmount: number
  totalAmount: number
}

export interface InvoicePreviewProps {
  data?: InvoiceData[]
}

export interface InvoicePreviewRef {
  open: () => void
  close: () => void
}
