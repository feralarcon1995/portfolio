'use client'

import { type CSSProperties, type KeyboardEvent, type PointerEvent, useEffect, useLayoutEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from '@/components/LocaleLink/LocaleLink'
import Footer from '@/components/Footer/Footer'
import MagneticButton from '@/components/motion/MagneticButton'
import RevealImage from '@/components/motion/RevealImage'
import RevealSection from '@/components/motion/RevealSection'
import Shape from '@/components/motion/Shape'
import SplitWords from '@/components/motion/SplitWords'
import { JOURNAL_STACK_CARD_LABELS, type JournalExperience } from '@/data/journalExperiences'
import { format } from '@/i18n'
import { useT } from '@/i18n/client'
import { pickAccent } from '@/lib/accent'
import { getGsap, getLenis, prefersReducedMotion } from '@/lib/motion/motion'
import styles from './journalEntry.module.scss'

const pad = (n: number) => String(n).padStart(2, '0')
const SWIPE_PX = 48

/** Editorial testimonial slider: one quote at a time, arrow keys, buttons, dots and swipe. */
function Testimonials({ entry }: { entry: JournalExperience }) {
  const t = useT()
  const total = entry.testimonials.length
  const [active, setActive] = useState(0)
  const stageRef = useRef<HTMLDivElement>(null)
  const startX = useRef<number | null>(null)
  const mounted = useRef(false)

  const go = (next: number) => setActive(((next % total) + total) % total)

  useEffect(() => {
    // Skip the first paint; afterwards ease the incoming quote in.
    if (!mounted.current) {
      mounted.current = true
      return
    }
    const stage = stageRef.current
    if (!stage || prefersReducedMotion()) return
    let cancelled = false
    getGsap().then(({ gsap }) => {
      const current = stage.querySelector('[data-quote-active]')
      if (cancelled || !current) return
      gsap.fromTo(current, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out' })
    })
    return () => {
      cancelled = true
    }
  }, [active])

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      go(active + 1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      go(active - 1)
    }
  }

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    startX.current = event.clientX
  }
  const onPointerUp = (event: PointerEvent<HTMLElement>) => {
    if (startX.current === null) return
    const delta = event.clientX - startX.current
    startX.current = null
    if (Math.abs(delta) >= SWIPE_PX) go(active + (delta < 0 ? 1 : -1))
  }

  return (
    <section data-bg="red" className={styles.testimonials} aria-labelledby="testimonials-heading">
      <div className={styles.testimonialsInner}>
        <div className={styles.sectionHead}>
          <span className={styles.sectionNo}>(03)</span>
          <SplitWords as="h2" text={t.journalPage.signals} className={styles.h2Light} />
          <span id="testimonials-heading" className="sr-only">
            {t.journalPage.signals}
          </span>
        </div>

        <div
          className={styles.slider}
          role="group"
          aria-roledescription="carousel"
          aria-label={t.journalPage.signals}
          tabIndex={total > 1 ? 0 : undefined}
          onKeyDown={total > 1 ? onKeyDown : undefined}
          onPointerDown={total > 1 ? onPointerDown : undefined}
          onPointerUp={total > 1 ? onPointerUp : undefined}
          onPointerCancel={() => {
            startX.current = null
          }}
        >
          <div ref={stageRef} className={styles.stage} aria-live={total > 1 ? 'polite' : undefined}>
            {entry.testimonials.map((tm, i) => {
              const isActive = i === active
              return (
                <figure
                  key={tm.id}
                  className={styles.quoteCard}
                  data-quote-active={isActive || undefined}
                  aria-hidden={isActive ? undefined : true}
                  aria-roledescription="slide"
                  aria-label={format(t.journal.goToTestimonial, { n: i + 1 })}
                  style={{ ['--card-accent' as string]: pickAccent(tm.color) } as CSSProperties}
                >
                  <Shape kind="plus" size="clamp(1.25rem, 3vw, 2.25rem)" className={styles.quoteShape} />
                  <blockquote className={styles.quote}>{tm.quote}</blockquote>
                  <figcaption className={styles.quoteBy}>
                    <span className={styles.author}>{tm.author}</span>
                    <span className={styles.position}>{tm.position}</span>
                    <a
                      className={styles.linkedin}
                      href={tm.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={isActive ? undefined : -1}
                    >
                      {t.journalPage.linkedin} &#8599;
                    </a>
                  </figcaption>
                </figure>
              )
            })}
          </div>

          {total > 1 ? (
            <div className={styles.sliderNav}>
              <span className={styles.sliderCount} aria-hidden="true">
                {pad(active + 1)} / {pad(total)}
              </span>
              <div className={styles.dots}>
                {entry.testimonials.map((tm, i) => (
                  <button
                    key={tm.id}
                    type="button"
                    className={styles.dot}
                    aria-label={format(t.journal.goToTestimonial, { n: i + 1 })}
                    aria-current={i === active ? 'true' : undefined}
                    onClick={() => go(i)}
                  />
                ))}
              </div>
              <div className={styles.arrows}>
                <button type="button" className={styles.arrow} onClick={() => go(active - 1)} aria-label={t.journal.prevTestimonial}>
                  <span aria-hidden="true">&larr;</span>
                </button>
                <button type="button" className={styles.arrow} onClick={() => go(active + 1)} aria-label={t.journal.nextTestimonial}>
                  <span aria-hidden="true">&rarr;</span>
                </button>
              </div>
              <span className="sr-only">{t.journal.swipeHorizontal}</span>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}

export default function JournalArticle({ entry }: { entry: JournalExperience }) {
  const t = useT()

  useLayoutEffect(() => {
    const goTop = () => {
      window.scrollTo(0, 0)
      getLenis()?.scrollTo(0, { immediate: true })
    }
    goTop()
    const id = requestAnimationFrame(goTop)
    return () => cancelAnimationFrame(id)
  }, [entry.slug])

  const techLine = entry.stack.map((s) => s.name).join(' · ')
  const station = /current|actual/i.test(entry.date) ? t.journalPage.currentStation : t.journalPage.archivedRun
  const accent = pickAccent(entry.color)

  return (
    <>
      <article className={styles.root} style={{ ['--accent' as string]: accent } as CSSProperties}>
        <header data-bg="paper" className={styles.hero}>
          <Link href="/#experiencie" className={styles.back} scroll={false}>
            <span aria-hidden="true">&larr;</span>
            <span>{t.journalPage.back.replace(/^\s*←\s*/, '')}</span>
          </Link>

          <div className={styles.topRow}>
            <span className={styles.code}>({entry.entryCode})</span>
            <span className={styles.station}>
              {t.journalPage.entry}
              {entry.entryCode} &mdash; {station}
            </span>
            <span className={styles.date}>{entry.date.toUpperCase()}</span>
          </div>
          <span className={styles.rule} aria-hidden="true" />

          <SplitWords as="h1" text={entry.company.toUpperCase()} className={styles.company} start="top 100%" />
          <p className={styles.role}>{entry.title}</p>

          <dl className={styles.meta}>
            <div className={styles.metaCell}>
              <dt>{t.journalPage.period}</dt>
              <dd>{entry.date.toUpperCase()}</dd>
            </div>
            <div className={styles.metaCell}>
              <dt>{t.journalPage.location}</dt>
              <dd>{entry.location}</dd>
            </div>
            <div className={`${styles.metaCell} ${styles.metaWide}`}>
              <dt>{t.journalPage.technology}</dt>
              <dd>{techLine}</dd>
            </div>
          </dl>

          {entry.link_company ? (
            <div className={styles.visit}>
              <MagneticButton href={entry.link_company} tone="outline">
                {t.journalPage.openOrg}
              </MagneticButton>
            </div>
          ) : null}
        </header>

        <section data-bg="paper" className={styles.body}>
          <RevealSection as="div" stagger className={styles.copyCol}>
            {entry.bodyParagraphs.map((para, i) => (
              <div key={i} className={styles.copyBlock}>
                <span className={styles.copyIndex} aria-hidden="true">
                  ({pad(i + 1)})
                </span>
                <p className={`${styles.copyText} ${i === 0 ? styles.dropCap : ''}`}>{para}</p>
              </div>
            ))}
          </RevealSection>

          <div className={styles.visualCol}>
            <RevealImage from="bottom" parallax className={styles.visualFrame}>
              <Image
                src={entry.image}
                alt={`${entry.company} — ${entry.title}`}
                fill
                sizes="(max-width: 900px) 100vw, 40vw"
                className={styles.visualImg}
                priority
              />
            </RevealImage>
            <p className={styles.visualCaption}>
              {t.journalPage.visualProbe}
              {entry.entryCode}
            </p>
          </div>
        </section>

        <section data-bg="paper-2" className={styles.stack} aria-labelledby="stack-heading">
          <div className={styles.stackInner}>
            <div className={styles.sectionHead}>
              <span className={styles.sectionNo}>(02)</span>
              <SplitWords as="h2" text={t.journalPage.stackComposition} className={styles.h2} />
              <span id="stack-heading" className="sr-only">
                {t.journalPage.stackComposition}
              </span>
              <span className={styles.stackCount}>
                {pad(entry.stack.length)} {t.journalPage.nodes}
              </span>
            </div>
            <RevealSection as="div" stagger className={styles.stackRow}>
              {entry.stack.map((item, i) => {
                const label =
                  i < JOURNAL_STACK_CARD_LABELS.length
                    ? (t.journalPage.stackLabels[i] ?? JOURNAL_STACK_CARD_LABELS[i])
                    : `${t.journalPage.layer}${pad(i + 1)}`
                return (
                  <div key={item.id} className={styles.stackCell}>
                    <span className={styles.stackLabel}>{label}</span>
                    <p className={styles.stackName}>{item.name}</p>
                  </div>
                )
              })}
            </RevealSection>
          </div>
        </section>

        {entry.testimonials.length > 0 ? <Testimonials entry={entry} /> : null}
      </article>
      <Footer />
    </>
  )
}
