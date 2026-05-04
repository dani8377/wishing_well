import type { Wish, Fountain } from './wishes'

export interface CreateWishRequest {
  body: string
  fountainSlug: string
  sessionToken: string
}

export interface CreateWishResponse {
  wish: Wish
}

export interface AddCoinRequest {
  wishId: string
  fountainId: string
  sessionToken: string
}

export interface AddCoinResponse {
  coinCount: number
}

export interface ListWishesResponse {
  wishes: Wish[]
  fountain: Fountain
}

export interface ApiError {
  error: string
}
