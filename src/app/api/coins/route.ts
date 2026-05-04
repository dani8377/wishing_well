import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdminClient } from '@/lib/supabase/server'
import { hashToken } from '@/lib/session'
import { addCoinSchema } from '@/components/wish-form/WishForm.schema'
import type { AddCoinResponse, ApiError } from '@/types/api'

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  const parsed = addCoinSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json<ApiError>(
      { error: parsed.error.issues[0]?.message ?? 'Invalid request' },
      { status: 400 },
    )
  }

  const { wishId, fountainId, sessionToken } = parsed.data
  const tokenHash = await hashToken(sessionToken)
  const supabase = getSupabaseAdminClient()

  // Verify wish exists and is not hidden
  const { data: wish, error: wishError } = await supabase
    .from('wishes')
    .select('id, coin_count')
    .eq('id', wishId)
    .eq('fountain_id', fountainId)
    .eq('is_hidden', false)
    .single()

  if (wishError || !wish) {
    return NextResponse.json<ApiError>({ error: 'Wish not found' }, { status: 404 })
  }

  // Insert coin — trigger will increment wishes.coin_count
  const { error: coinError } = await supabase.from('coins').insert({
    wish_id: wishId,
    fountain_id: fountainId,
    session_token: tokenHash,
  })

  if (coinError) {
    return NextResponse.json<ApiError>({ error: 'Failed to add coin' }, { status: 500 })
  }

  // Fetch the updated coin_count after the trigger fires
  const { data: updated } = await supabase
    .from('wishes')
    .select('coin_count')
    .eq('id', wishId)
    .single()

  return NextResponse.json<AddCoinResponse>({ coinCount: updated?.coin_count ?? wish.coin_count + 1 })
}
