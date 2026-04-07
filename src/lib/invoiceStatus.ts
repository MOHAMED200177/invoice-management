const tones = [
  'paid',
  'partially_paid',
  'overdue',
  'draft',
  'issued',
  'cancelled',
  'refunded',
  'default',
] as const

export type InvoiceStatusTone = (typeof tones)[number]

export function invoiceStatusTone(status: string): InvoiceStatusTone {
  if (tones.includes(status as InvoiceStatusTone))
    return status as InvoiceStatusTone
  return 'default'
}
