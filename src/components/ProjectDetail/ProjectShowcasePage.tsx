'use client'

import { type CSSProperties, useRef } from 'react'
import Image from 'next/image'
import Link from '@/components/LocaleLink/LocaleLink'
import MagneticButton from '@/components/motion/MagneticButton'
import RevealSection from '@/components/motion/RevealSection'
import RollLink from '@/components/motion/RollLink'
import Shape from '@/components/motion/Shape'
import SplitWords from '@/components/motion/SplitWords'
import type { Project } from '@/data/projectsData'
import { useT } from '@/i18n/client'
import { MQ, docTop } from '@/lib/motion/motion'
import { onPreloaderReveal } from '@/lib/motion/preloader-signal'
import { useGsap } from '@/lib/motion/use-gsap'
import type { ProjectDetailViewModel } from '@/lib/projectDetailViewModel'
import ProjectGallery from './ProjectGallery'
import styles from './projectShowcase.module.scss'

const pad = (n: number) => String(n).padStart(2, '0')

function renderLeadWithAccent(text: string, phrase?: string) {
  if (!phrase || !text.includes(phrase)) return text
  const parts = text.split(phrase)
  return (
    <>
      {parts[0]}
      <span className={styles.accentPhrase}>{phrase}</span>
      {parts.slice(1).join(phrase)}
    </>
  )
}

function Rows({ items, withTitle }: { items: Array<{ title?: string; text: string }>; withTitle?: boolean }) {
  return (
    <ol className={styles.rows}>
      {items.map((item, i) => (
        <li key={`${i}-${item.title ?? item.text.slice(0, 24)}`} data-row className={styles.row}>
          <span className={styles.rowNo} aria-hidden="true">
            ({pad(i + 1)})
          </span>
          {withTitle ? (
            <>
              <h3 className={styles.rowTitle}>{item.title}</h3>
              <p className={styles.rowText}>{item.text}</p>
            </>
          ) : (
            <p className={`${styles.rowText} ${styles.rowTextWide}`}>{item.text}</p>
          )}
        </li>
      ))}
    </ol>
  )
}

type Props = {
  vm: ProjectDetailViewModel
  nextProject: Project | undefined
  /** Zero-based position of this project in the portfolio (for the (01) index). */
  index?: number
  total?: number
}

export default function ProjectShowcasePage({ vm, nextProject, index = 0, total }: Props) {
  const t = useT()
  const heroRef = useRef<HTMLElement>(null)
  const storyRef = useRef<HTMLDivElement>(null)
  const nextRef = useRef<HTMLDivElement>(null)
  const solutionRest = vm.solutionParagraphs.slice(1)
  const title = [vm.titleLine1, vm.titleLine2].filter(Boolean).join(' ')
  const overviewParagraphs = vm.overview.split(/\n{2,}/).filter(Boolean)
  const nextCover = nextProject?.images[0]
  const rootStyle = { ['--accent' as string]: vm.accent } as CSSProperties

  // Hero: the photo opens as an inset rounded frame, then (tablet/desktop) the scroll expands it to full bleed while
  // the giant title slides down over it. The rest of the page: rows draw their hairlines, the next project curtains up.
  useGsap(heroRef, ({ gsap, mm, scope }) => {
    mm.add(MQ.motion, () => {
      const frame = scope.querySelector<HTMLElement>('[data-hero-frame]')
      const inner = scope.querySelector<HTMLElement>('[data-hero-inner]')
      const photo = scope.querySelector<HTMLElement>('[data-hero-photo]')
      const fades = scope.querySelectorAll('[data-hero-fade]')
      const deco = scope.querySelector<HTMLElement>('[data-hero-deco]')
      const wide = window.matchMedia('(min-width: 900px)').matches
      const rest = wide ? 'inset(0% 14% 0% 14% round 24px)' : 'inset(0% 0% 0% 0% round 0px)'

      if (frame) gsap.set(frame, { clipPath: 'inset(34% 30% 34% 30% round 24px)' })
      if (inner) gsap.set(inner, { scale: 1.12 })
      gsap.set(fades, { opacity: 0, y: 28 })

      let played = false
      const play = () => {
        if (played) return
        played = true
        if (frame) gsap.to(frame, { clipPath: rest, duration: 1.6, ease: 'expo.inOut', delay: 0.15 })
        if (inner) gsap.to(inner, { scale: 1, duration: 2.2, ease: 'expo.out', delay: 0.15 })
        gsap.to(fades, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: 0.35 })
      }
      const failsafe = window.setTimeout(play, 3600)
      const unsubscribe = onPreloaderReveal(() => {
        window.clearTimeout(failsafe)
        play()
      })

      if (frame && photo) {
        gsap.fromTo(
          photo,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: 'none',
            scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        )
      }
      if (deco) {
        gsap.to(deco, {
          yPercent: -35,
          ease: 'none',
          scrollTrigger: { trigger: scope, start: 'top top', end: 'bottom top', scrub: true },
        })
      }

      // Tablet/desktop: frame expands to full bleed; title lags behind the page so it slides over the photo.
      if (wide && frame) {
        gsap.fromTo(
          frame,
          { clipPath: rest },
          {
            clipPath: 'inset(0% 0% 0% 0% round 0px)',
            ease: 'none',
            immediateRender: false,
            scrollTrigger: { trigger: frame, start: 'top 85%', end: 'top 10%', scrub: true },
          },
        )
        const title = scope.querySelector<HTMLElement>('[data-hero-title]')
        if (title) {
          gsap.to(title, {
            y: () => scope.offsetHeight * 0.42,
            ease: 'none',
            scrollTrigger: {
              start: () => docTop(scope),
              end: () => docTop(scope) + scope.offsetHeight,
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
        }
      }

      return () => {
        unsubscribe()
        window.clearTimeout(failsafe)
      }
    })
  })

  // Numbered rows draw their hairlines; the closing "next project" block curtains up to full bleed.
  useGsap(storyRef, ({ gsap, mm, scope }) => {
    mm.add(MQ.motion, () => {
      scope.querySelectorAll<HTMLElement>('[data-row]').forEach((row) => {
        gsap.fromTo(
          row,
          { '--draw': 0 },
          { '--draw': 1, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: row, start: 'top 94%', once: true } },
        )
      })
    })
  })

  useGsap(nextRef, ({ gsap, mm, scope }) => {
    mm.add(MQ.desktop, () => {
      const title = scope.querySelector<HTMLElement>('[data-next-title]')
      gsap.fromTo(
        scope,
        { clipPath: 'inset(16% 6% 0% 6% round 28px)' },
        {
          clipPath: 'inset(0% 0% 0% 0% round 0px)',
          ease: 'none',
          immediateRender: false,
          scrollTrigger: { trigger: scope, start: 'top 98%', end: 'top 30%', scrub: true },
        },
      )
      if (title) {
        gsap.fromTo(
          title,
          { yPercent: 25 },
          {
            yPercent: 0,
            ease: 'none',
            immediateRender: false,
            scrollTrigger: { trigger: scope, start: 'top 98%', end: 'top 30%', scrub: true },
          },
        )
      }
    })
  })

  const quote = (
    <RevealSection className={styles.quote}>
      <p className={styles.quoteLabel}>
        <Shape kind="plus" size="0.9em" />
        <span>{t.projectPage.visualLanguage}</span>
      </p>
      <blockquote className={styles.quoteText}>&ldquo;{vm.visualQuote}&rdquo;</blockquote>
    </RevealSection>
  )

  return (
    <article className={styles.root} style={rootStyle}>
      <header ref={heroRef} data-bg="paper" className={styles.hero}>
        <div data-hero-fade className={styles.topRow}>
          <span className={styles.code}>({pad(index + 1)})</span>
          <span className={styles.kicker}>{vm.kicker}</span>
          <span className={styles.year}>{vm.yearDisplay}</span>
          {total ? (
            <span className={styles.count} aria-hidden="true">
              {pad(index + 1)} / {pad(total)}
            </span>
          ) : null}
        </div>
        <span data-hero-fade className={styles.rule} aria-hidden="true" />

        <SplitWords as="h1" text={title} className={styles.title} start="top 100%" dataAttr="data-hero-title" />

        <div data-hero-fade className={styles.heroRow}>
          <p className={styles.heroSummary}>{vm.heroSummary}</p>
          <p className={styles.scrollHint}>
            <span>{t.projectPage.scrollToExplore}</span>
            <span aria-hidden="true">&darr;</span>
          </p>
        </div>

        {vm.heroImage ? (
          <div data-hero-frame className={styles.frame}>
            <div data-hero-photo className={styles.photo}>
              <div data-hero-inner className={styles.photoInner}>
                <Image src={vm.heroImage} alt={title} fill priority sizes="100vw" className={styles.photoImg} />
              </div>
            </div>
          </div>
        ) : null}



        <span data-hero-deco className={styles.deco} aria-hidden="true">
          {vm.decoWord}
        </span>
      </header>

      <div data-bg="paper" className={styles.galleryBlock}>
        {vm.gallery.length > 0 ? <ProjectGallery items={vm.gallery} label={t.projectPage.gallery} /> : null}
        {quote}
      </div>

      <div ref={storyRef} className={styles.story}>
        <aside className={styles.facts}>
            <dl className={styles.meta}>
              <div className={styles.metaCell}>
                <dt>{t.projectPage.role}</dt>
                <dd>{vm.meta.role}</dd>
              </div>
              <div className={styles.metaCell}>
                <dt>{t.projectPage.duration}</dt>
                <dd>{vm.meta.duration}</dd>
              </div>
              <div className={styles.metaCell}>
                <dt>{t.projectPage.year}</dt>
                <dd>{vm.meta.year}</dd>
              </div>
              <div className={styles.metaCell}>
                <dt>{t.projectPage.client}</dt>
                <dd>{vm.meta.client}</dd>
              </div>
              {vm.technologies.length > 0 ? (
                <div className={`${styles.metaCell} ${styles.metaWide}`}>
                  <dt>{t.projectPage.technologies}</dt>
                  <dd>{vm.technologies.join(' · ')}</dd>
                </div>
              ) : null}
            </dl>
          {vm.liveUrl || vm.githubUrl ? (
            <div className={styles.factLinks}>
              <h2 className="sr-only">{t.projectPage.links}</h2>
              {vm.liveUrl ? (
                <MagneticButton href={vm.liveUrl} tone="ink">
                  {t.projectPage.liveDemo} &#8599;
                </MagneticButton>
              ) : null}
              {vm.githubUrl ? (
                <MagneticButton href={vm.githubUrl} tone="outline">
                  {t.projectPage.viewOnGithub} &#8599;
                </MagneticButton>
              ) : null}
            </div>
          ) : null}
        </aside>
        <div className={styles.content}>
          <section data-bg="paper" className={styles.overview} aria-labelledby="overview-heading">
            <div className={styles.block}>
              <p className={styles.blockIndex}>(01)</p>
              <div className={styles.blockBody}>
                <SplitWords as="h2" text={t.projectPage.overview} className={styles.h2} />
                <RevealSection as="div" className={styles.prose}>
                  {overviewParagraphs.map((paragraph, i) => (
                    <p key={i} className={i === 0 ? styles.lead : undefined}>
                      {paragraph}
                    </p>
                  ))}
                  <ul className={styles.tags}>
                    {vm.tags.map((tag) => (
                      <li key={tag} className={styles.tag}>
                        {tag}
                      </li>
                    ))}
                  </ul>
                </RevealSection>
              </div>
            </div>
            <span id="overview-heading" className="sr-only">
              {t.projectPage.overview}
            </span>
          </section>

          <section data-bg="paper-2" className={styles.solution} aria-labelledby="solution-heading">
            <div className={styles.block}>
              <p className={styles.blockIndex}>(02)</p>
              <div className={styles.blockBody}>
                <SplitWords as="h2" text={t.projectPage.solution} className={styles.h2} />
                <span id="solution-heading" className="sr-only">
                  {t.projectPage.solution}
                </span>
                {vm.solutionParagraphs[0] ? (
                  <RevealSection as="div" className={styles.solutionLead}>
                    <p>{renderLeadWithAccent(vm.solutionParagraphs[0], vm.solutionAccentPhrase)}</p>
                  </RevealSection>
                ) : null}
                {solutionRest.length > 0 ? (
                  <RevealSection as="div" stagger className={styles.prose}>
                    {solutionRest.map((paragraph, i) => (
                      <p key={i}>{paragraph}</p>
                    ))}
                  </RevealSection>
                ) : null}
              </div>
            </div>
          </section>

          <section data-bg="paper" className={styles.listSection} aria-labelledby="features-heading">
            <div className={styles.block}>
              <p className={styles.blockIndex}>(03)</p>
              <div className={styles.blockBody}>
                <SplitWords as="h2" text={t.projectPage.keyFeatures} className={styles.h2} />
                <span id="features-heading" className="sr-only">
                  {t.projectPage.keyFeatures}
                </span>
                <RevealSection as="div">
                  <Rows withTitle items={vm.features.map((f) => ({ title: f.title, text: f.description }))} />
                </RevealSection>
              </div>
            </div>
          </section>

          {vm.highlights.length > 0 || vm.challenges.length > 0 ? (
            <section data-bg="paper" className={styles.listSection}>
              {vm.highlights.length > 0 ? (
                <div className={styles.block}>
                  <p className={styles.blockIndex}>(04)</p>
                  <div className={styles.blockBody}>
                    <SplitWords as="h2" text={t.projectPage.highlights} className={styles.h2} />
                    <RevealSection as="div">
                      <Rows items={vm.highlights.map((text) => ({ text }))} />
                    </RevealSection>
                  </div>
                </div>
              ) : null}
              {vm.challenges.length > 0 ? (
                <div className={styles.block}>
                  <p className={styles.blockIndex}>(05)</p>
                  <div className={styles.blockBody}>
                    <SplitWords as="h2" text={t.projectPage.challenges} className={styles.h2} />
                    <RevealSection as="div">
                      <Rows items={vm.challenges.map((text) => ({ text }))} />
                    </RevealSection>
                  </div>
                </div>
              ) : null}
            </section>
          ) : null}

        </div>
      </div>

      <nav data-bg="paper" className={styles.closure} aria-label={t.projectPage.nextProject}>
        <Link href="/#projects" className={styles.back}>
          <span className={styles.eyebrow}>{t.projectPage.backToIndex}</span>
          <span className={styles.backTitle}>{t.projectPage.returnHome}</span>
        </Link>

        <div ref={nextRef} className={styles.next}>
          <p className={styles.eyebrow}>{t.projectPage.nextProject}</p>
          <RollLink
            href={nextProject ? `/projects/${nextProject.id}` : '/#projects'}
            className={styles.nextLink}
            underline={false}
          >
            <span data-next-title className={styles.nextTitle}>
              {nextProject ? nextProject.title.toUpperCase() : t.projectPage.allWork} &rarr;
            </span>
          </RollLink>
          {nextCover ? (
            <span className={styles.nextPreview} aria-hidden="true">
              <Image src={nextCover.src} alt="" fill sizes="(max-width: 767px) 80vw, 30vw" className={styles.nextImg} />
            </span>
          ) : null}
        </div>
      </nav>
    </article>
  )
}
