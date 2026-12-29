export interface DemoPayslip {
  id: string
  year: number
  month: number
  fileName: string
  grossAmount: number
  netAmount: number
  note?: string
}

export const MONTHS_SHORT = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
] as const

export const MONTHS_LONG = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
] as const

/**
 * Dados 100% fictícios para demonstração na landing page (2024–2026).
 * Não contêm qualquer informação salarial ou pessoal real.
 */
export const DEMO_PAYSLIPS: DemoPayslip[] = [
  // 2024
  { id: '2024-01', year: 2024, month: 1, fileName: 'Talão de Vencimento - Janeiro.pdf', grossAmount: 1580, netAmount: 1215 },
  { id: '2024-02', year: 2024, month: 2, fileName: 'Talão de Vencimento - Fevereiro.pdf', grossAmount: 1580, netAmount: 1215 },
  { id: '2024-03', year: 2024, month: 3, fileName: 'Talão de Vencimento - Março.pdf', grossAmount: 1620, netAmount: 1242 },
  { id: '2024-04', year: 2024, month: 4, fileName: 'Talão de Vencimento - Abril.pdf', grossAmount: 1580, netAmount: 1215 },
  { id: '2024-05', year: 2024, month: 5, fileName: 'Talão de Vencimento - Maio.pdf', grossAmount: 1610, netAmount: 1236 },
  { id: '2024-06', year: 2024, month: 6, fileName: 'Talão de Vencimento - Junho.pdf', grossAmount: 2940, netAmount: 2180, note: 'Inclui sub. de férias' },
  { id: '2024-07', year: 2024, month: 7, fileName: 'Talão de Vencimento - Julho.pdf', grossAmount: 1580, netAmount: 1215 },
  { id: '2024-08', year: 2024, month: 8, fileName: 'Talão de Vencimento - Agosto.pdf', grossAmount: 1605, netAmount: 1232 },
  { id: '2024-09', year: 2024, month: 9, fileName: 'Talão de Vencimento - Setembro.pdf', grossAmount: 1580, netAmount: 1215 },
  { id: '2024-10', year: 2024, month: 10, fileName: 'Talão de Vencimento - Outubro.pdf', grossAmount: 1640, netAmount: 1255 },
  { id: '2024-11', year: 2024, month: 11, fileName: 'Talão de Vencimento - Novembro.pdf', grossAmount: 2940, netAmount: 2180, note: 'Inclui sub. de Natal' },
  { id: '2024-12', year: 2024, month: 12, fileName: 'Talão de Vencimento - Dezembro.pdf', grossAmount: 1595, netAmount: 1226 },

  // 2025
  { id: '2025-01', year: 2025, month: 1, fileName: 'Talão de Vencimento - Janeiro.pdf', grossAmount: 1660, netAmount: 1272 },
  { id: '2025-02', year: 2025, month: 2, fileName: 'Talão de Vencimento - Fevereiro.pdf', grossAmount: 1660, netAmount: 1272 },
  { id: '2025-03', year: 2025, month: 3, fileName: 'Talão de Vencimento - Março.pdf', grossAmount: 1690, netAmount: 1294 },
  { id: '2025-04', year: 2025, month: 4, fileName: 'Talão de Vencimento - Abril.pdf', grossAmount: 1660, netAmount: 1272 },
  { id: '2025-05', year: 2025, month: 5, fileName: 'Talão de Vencimento - Maio.pdf', grossAmount: 1715, netAmount: 1310 },
  { id: '2025-06', year: 2025, month: 6, fileName: 'Talão de Vencimento - Junho.pdf', grossAmount: 3095, netAmount: 2295, note: 'Inclui sub. de férias' },
  { id: '2025-07', year: 2025, month: 7, fileName: 'Talão de Vencimento - Julho.pdf', grossAmount: 1660, netAmount: 1272 },
  { id: '2025-08', year: 2025, month: 8, fileName: 'Talão de Vencimento - Agosto.pdf', grossAmount: 1680, netAmount: 1286 },
  { id: '2025-09', year: 2025, month: 9, fileName: 'Talão de Vencimento - Setembro.pdf', grossAmount: 1660, netAmount: 1272 },
  { id: '2025-10', year: 2025, month: 10, fileName: 'Talão de Vencimento - Outubro.pdf', grossAmount: 1725, netAmount: 1318 },
  { id: '2025-11', year: 2025, month: 11, fileName: 'Talão de Vencimento - Novembro.pdf', grossAmount: 3095, netAmount: 2295, note: 'Inclui sub. de Natal' },
  { id: '2025-12', year: 2025, month: 12, fileName: 'Talão de Vencimento - Dezembro.pdf', grossAmount: 1690, netAmount: 1294 },

  // 2026
  { id: '2026-01', year: 2026, month: 1, fileName: 'Talão de Vencimento - Janeiro.pdf', grossAmount: 1740, netAmount: 1332 },
  { id: '2026-02', year: 2026, month: 2, fileName: 'Talão de Vencimento - Fevereiro.pdf', grossAmount: 1740, netAmount: 1332 },
  { id: '2026-03', year: 2026, month: 3, fileName: 'Talão de Vencimento - Março.pdf', grossAmount: 1790, netAmount: 1368 }
]
