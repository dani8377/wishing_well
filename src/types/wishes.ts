export interface Fountain {
  id: string
  slug: string
  name: string
  description: string | null
  is_active: boolean
  created_at: string
}

export interface Wish {
  id: string
  fountain_id: string
  body: string
  coin_count: number
  is_fulfilled: boolean
  created_at: string
  // session_token intentionally omitted from the client type
}

export interface Coin {
  id: string
  wish_id: string
  fountain_id: string
  payment_status: 'mock' | 'pending' | 'succeeded' | 'refunded'
  created_at: string
}

export type CoinTier = 1 | 2 | 3 | 4

export function getCoinTier(coinCount: number): CoinTier {
  if (coinCount >= 10) return 4
  if (coinCount >= 5) return 3
  if (coinCount >= 2) return 2
  return 1
}
