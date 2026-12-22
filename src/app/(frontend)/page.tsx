import React from 'react'

import { Hero } from '@/components/Hero'
import { PageFrame, TextStyleSheet } from '@/components/PageFrame'
import { loadGlobal, loadList } from '@/lib/data'

export default async function HomePage() {
  const [hero, facts, offices] = await Promise.all([loadGlobal('hero'), loadGlobal('homeFacts'), loadList('offices')])
  return (
    <PageFrame name="home" textStyles={hero.textStyles}>
      <TextStyleSheet scope=".page-home .facts" page="homeFacts" settings={facts.textStyles} />
      <Hero hero={hero} facts={facts.facts} offices={offices} />
    </PageFrame>
  )
}
