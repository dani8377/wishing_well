import { notFound } from 'next/navigation'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import FountainPage from './FountainPage'
import type { Wish } from '@/types/wishes'

interface Props {
  params: Promise<{ fountainSlug: string }>
}

export async function generateMetadata({ params }: Props) {
  const { fountainSlug } = await params
  const supabase = await getSupabaseServerClient()
  const { data } = await supabase
    .from('fountains')
    .select('name, description')
    .eq('slug', fountainSlug)
    .single()

  return {
    title: data?.name ?? 'Wishing Well',
    description: data?.description ?? 'Cast your wish to the waters.',
  }
}

export default async function Page({ params }: Props) {
  const { fountainSlug } = await params
  const supabase = await getSupabaseServerClient()

  const { data: fountain } = await supabase
    .from('fountains')
    .select('*')
    .eq('slug', fountainSlug)
    .eq('is_active', true)
    .single()

  if (!fountain) notFound()

  const { data: rawWishes } = await supabase
    .from('wishes')
    .select('id, fountain_id, body, coin_count, is_fulfilled, created_at')
    .eq('fountain_id', fountain.id)
    .eq('is_hidden', false)
    .order('coin_count', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(100)

  const wishes: Wish[] = rawWishes ?? []

  return <FountainPage fountain={fountain} initialWishes={wishes} />
}
