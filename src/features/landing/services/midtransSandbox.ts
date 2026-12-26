export interface CreateQrisPayload {
  orderId: string
  amount: number
  donorName: string
}

export interface QrisTransactionResponse {
  orderId: string
  qrUrl: string
  amount: number
  status: 'pending' | 'settlement' | 'expire'
  isSandboxMock: boolean
}

export async function createMidtransQris(
  payload: CreateQrisPayload,
): Promise<QrisTransactionResponse> {
  const apiUrl = import.meta.env.VITE_MIDTRANS_API_URL as string | undefined

  if (apiUrl) {
    const res = await fetch(`${apiUrl}/midtrans-qris`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) {
      throw new Error(`Midtrans API error: ${res.status}`)
    }
    return (await res.json()) as QrisTransactionResponse
  }

  // Fallback sandbox mock (aman di frontend tanpa Server Key)
  await new Promise((r) => setTimeout(r, 450))
  return {
    orderId: payload.orderId,
    qrUrl: '/assets/uploads/snap_Scan_a987027fab.png',
    amount: payload.amount,
    status: 'pending',
    isSandboxMock: true,
  }
}

export async function checkMidtransStatus(
  orderId: string,
): Promise<'pending' | 'settlement' | 'expire'> {
  const apiUrl = import.meta.env.VITE_MIDTRANS_API_URL as string | undefined

  if (apiUrl) {
    const res = await fetch(`${apiUrl}/midtrans-status?orderId=${encodeURIComponent(orderId)}`)
    if (!res.ok) return 'pending'
    const data = (await res.json()) as { status?: 'pending' | 'settlement' | 'expire' }
    return data.status ?? 'pending'
  }

  return 'settlement'
}
