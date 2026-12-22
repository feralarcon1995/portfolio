import type { GetStaticPaths, GetStaticProps } from 'next'
import dynamic from 'next/dynamic'
import { Layout } from '@/layouts/Layout'
import { projectData, type Project } from '@/data/projectsData'
import { buildProjectDetailViewModel } from '@/lib/projectDetailViewModel'
import ProjectShowcasePage from '@/components/ProjectDetail/ProjectShowcasePage'
import { getSiteUrl } from '@/lib/siteUrl'
import { localizeProject, localizeProjects } from '@/lib/i18n/localize'
import { normalizeLocale, LOCALES } from '@/lib/i18n/locale'
import { useT } from '@/i18n'

const Footer = dynamic(() => import('@/components/Footer/Footer'), { ssr: true })

type PageProps = {
  project: Project
  nextProject: Project | null
}

export default function ProjectDetail({ project, nextProject }: PageProps) {
  const t = useT()
  const vm = buildProjectDetailViewModel(project, { kickerSuffix: t.projectPage.kickerSuffix })
  const siteUrl = getSiteUrl()
  const imagePath = project.heroImage || project.images[0]?.src || '/hero.png'

  return (
    <Layout
      title={project.title}
      description={project.summary}
      image={`${siteUrl}${imagePath}`}
      type="article"
      showCircularText={false}
    >
      <ProjectShowcasePage vm={vm} nextProject={nextProject ?? undefined} />
      <Footer />
    </Layout>
  )
}

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: LOCALES.flatMap((locale) =>
    projectData.map((project) => ({ params: { id: project.id }, locale })),
  ),
  fallback: false,
})

export const getStaticProps: GetStaticProps<PageProps> = async (ctx) => {
  const id = ctx.params?.id
  if (typeof id !== 'string') return { notFound: true }

  const locale = normalizeLocale(ctx.locale)
  const original = projectData.find((item) => item.id === id)
  if (!original) return { notFound: true }

  const project = localizeProject(original, locale)
  const next = projectData.find((p) => p.id === original.next)
  const nextProject = next ? localizeProjects([next], locale)[0] : null

  return {
    props: { project, nextProject },
  }
}
