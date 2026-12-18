import React from 'react'

import { Hero } from '@/components/Hero'
import { loadGlobal, loadList } from '@/lib/data'

export default async function HomePage() {
  const [hero, facts, offices] = await Promise.all([loadGlobal('hero'), loadGlobal('homeFacts'), loadList('offices')])
  return <Hero hero={hero} facts={facts.facts} offices={offices} />
}
