import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdminClient } from '@/lib/supabase/server'
import type { ApiError } from '@/types/api'
import type { Wish } from '@/types/wishes'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const supabase = getSupabaseAdminClient()

  const { data: wish, error } = await supabase
    .from('wishes')
    .select('id, fountain_id, body, coin_count, is_fulfilled, created_at')
    .eq('id', id)
    .eq('is_hidden', false)
    .single()

  if (error || !wish) {
    return NextResponse.json<ApiError>({ error: 'Wish not found' }, { status: 404 })
  }

  return NextResponse.json<Wish>(wish)
}
