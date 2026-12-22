import type { GetServerSideProps } from 'next'
import { journalExperiences } from '@/data/journalExperiences'
import { projectData } from '@/data/projectsData'
import { getSiteUrl } from '@/lib/siteUrl'
import { buildSitemapXml } from '@/lib/sitemap'

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const xml = buildSitemapXml({
    base: getSiteUrl(),
    lastmod: new Date().toISOString(),
    journalSlugs: journalExperiences.map((e) => e.slug),
    projectIds: projectData.map((p) => p.id),
  })

  res.setHeader('Content-Type', 'text/xml; charset=utf-8')
  res.write(xml)
  res.end()

  return { props: {} }
}

export default function SitemapXml() {
  return null
}
