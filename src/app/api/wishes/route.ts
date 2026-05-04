import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdminClient } from '@/lib/supabase/server'
import { hashToken } from '@/lib/session'
import { wishSchema } from '@/components/wish-form/WishForm.schema'
import type { ListWishesResponse, CreateWishResponse, ApiError } from '@/types/api'

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const fountainSlug = searchParams.get('fountainSlug')

  if (!fountainSlug) {
    return NextResponse.json<ApiError>({ error: 'fountainSlug required' }, { status: 400 })
  }

  const supabase = getSupabaseAdminClient()

  const { data: fountain, error: fountainError } = await supabase
    .from('fountains')
    .select('*')
    .eq('slug', fountainSlug)
    .eq('is_active', true)
    .single()

  if (fountainError || !fountain) {
    return NextResponse.json<ApiError>({ error: 'Fountain not found' }, { status: 404 })
  }

  const { data: wishes, error: wishError } = await supabase
    .from('wishes')
    .select('id, fountain_id, body, coin_count, is_fulfilled, created_at')
    .eq('fountain_id', fountain.id)
    .eq('is_hidden', false)
    .order('coin_count', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(100)

  if (wishError) {
    return NextResponse.json<ApiError>({ error: 'Failed to fetch wishes' }, { status: 500 })
  }

  return NextResponse.json<ListWishesResponse>({ wishes: wishes ?? [], fountain })
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  const parsed = wishSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json<ApiError>(
      { error: parsed.error.issues[0]?.message ?? 'Invalid request' },
      { status: 400 },
    )
  }

  const { body: wishBody, fountainSlug, sessionToken } = parsed.data
  const tokenHash = await hashToken(sessionToken)
  const supabase = getSupabaseAdminClient()

  const { data: fountain, error: fountainError } = await supabase
    .from('fountains')
    .select('id')
    .eq('slug', fountainSlug)
    .eq('is_active', true)
    .single()

  if (fountainError || !fountain) {
    return NextResponse.json<ApiError>({ error: 'Fountain not found' }, { status: 404 })
  }

  const { data: wish, error: wishError } = await supabase
    .from('wishes')
    .insert({ fountain_id: fountain.id, session_token: tokenHash, body: wishBody })
    .select('id, fountain_id, body, coin_count, is_fulfilled, created_at')
    .single()

  if (wishError || !wish) {
    return NextResponse.json<ApiError>({ error: 'Failed to save wish' }, { status: 500 })
  }

  // Insert the first coin (marked is_first so the trigger skips the counter increment)
  await supabase.from('coins').insert({
    wish_id: wish.id,
    fountain_id: fountain.id,
    session_token: tokenHash,
    coin_metadata: { is_first: 'true' },
  })

  // Upsert session record
  await supabase.from('sessions').upsert(
    { token_hash: tokenHash, fountain_id: fountain.id, wish_count: 1, last_seen_at: new Date().toISOString() },
    { onConflict: 'token_hash', ignoreDuplicates: false },
  )

  return NextResponse.json<CreateWishResponse>({ wish }, { status: 201 })
}
