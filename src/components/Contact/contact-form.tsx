"use client";

import React, { memo, useCallback, useEffect, useId, useRef, useState } from "react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import MagneticButton from "@/components/motion/MagneticButton";
import RollLink from "@/components/motion/RollLink";
import Shape from "@/components/motion/Shape";
import SplitWords from "@/components/motion/SplitWords";
import { useT } from "@/i18n/client";
import { format } from "@/i18n";
import { getTurnstileSiteKey } from "@/lib/contact/turnstile";
import { getGsap, prefersReducedMotion } from "@/lib/motion/motion";
import { CONTACT_EMAIL, CONTACT_MAILTO } from "@/lib/site";
import styles from "./contact-form.module.scss";

const TURNSTILE_SITE_KEY = getTurnstileSiteKey();

interface FormData {
  name: string;
  email: string;
  message: string;
}

const SOCIALS = [
  { id: "linkedin", label: "LinkedIn", url: "https://www.linkedin.com/in/feralarcon1995/" },
  { id: "github", label: "GitHub", url: "https://github.com/feralarcon1995" },
  { id: "x", label: "X", url: "https://x.com/medicenferpy" },
];

const ContactForm = memo(() => {
  const t = useT();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    message: "",
  });
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [captchaError, setCaptchaError] = useState<string>("");
  const [captchaValue, setCaptchaValue] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const [isMobile, setIsMobile] = useState(false);
  const turnstileRef = useRef<TurnstileInstance>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const againRef = useRef<HTMLButtonElement>(null);
  const shakeRef = useRef<HTMLDivElement>(null);
  const [errorTick, setErrorTick] = useState(0);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Send timeline: fields lift away, a paper plane flies along the path, "Message sent" clip-reveals.
  // Reduced motion: no timeline, the CSS state alone shows the confirmation.
  useEffect(() => {
    if (!isSubmitted) return;
    const stage = stageRef.current;
    if (!stage) return;
    let cancelled = false;
    let timeline: { kill: () => void } | null = null;
    const targets = "[data-contact-fields], [data-plane], [data-flight], [data-contact-confirm], [data-confirm-item], [data-confirm-word]";

    getGsap().then(({ gsap }) => {
      if (cancelled) return;
      if (prefersReducedMotion()) {
        againRef.current?.focus({ preventScroll: true });
        return;
      }
      const q = gsap.utils.selector(stage);
      const flight = stage.querySelector<SVGPathElement>("[data-flight]");
      timeline = gsap
        .timeline({
          defaults: { ease: "expo.inOut" },
          onComplete: () => againRef.current?.focus({ preventScroll: true }),
        })
        .to(q("[data-contact-fields]"), { autoAlpha: 0, y: -24, scaleY: 0.4, transformOrigin: "50% 0%", duration: 0.6, ease: "power2.in" }, 0)
        .fromTo(q("[data-plane]"), { autoAlpha: 0, scale: 0.3 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "power2.out" }, 0.15)
        .fromTo(q("[data-flight]"), { strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: 1.1, ease: "power1.inOut" }, 0.3)
        .to(
          q("[data-plane]"),
          {
            motionPath: { path: flight ?? "", align: flight ?? undefined, alignOrigin: [0.5, 0.5], autoRotate: true },
            duration: 1.2,
            ease: "power2.inOut",
          },
          0.3,
        )
        .to(q("[data-plane]"), { autoAlpha: 0, scale: 0.3, duration: 0.25, ease: "power2.in" }, 1.4)
        .to(q("[data-flight]"), { autoAlpha: 0, duration: 0.4, ease: "power2.in" }, 1.45)
        .fromTo(
          q("[data-contact-confirm]"),
          { clipPath: "inset(100% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9 },
          1.2,
        )
        .fromTo(q("[data-confirm-word]"), { yPercent: 115 }, { yPercent: 0, duration: 0.9, stagger: 0.09, ease: "expo.out" }, 1.5)
        .fromTo(q("[data-confirm-item]"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08, ease: "expo.out" }, 1.7);
    });

    return () => {
      cancelled = true;
      timeline?.kill();
      getGsap().then(({ gsap }) => gsap.set(stage.querySelectorAll(targets), { clearProps: "all" }));
    };
  }, [isSubmitted]);

  // Error: the submit button shakes once (instant under reduced motion: only the inline alert shows).
  useEffect(() => {
    if (!errorTick || prefersReducedMotion()) return;
    const el = shakeRef.current;
    if (!el) return;
    let tween: { kill: () => void } | null = null;
    let cancelled = false;
    getGsap().then(({ gsap }) => {
      if (cancelled) return;
      tween = gsap.fromTo(el, { x: 0 }, { x: 0, duration: 0.5, ease: "none", keyframes: { x: [-8, 7, -5, 4, -2, 0] } });
    });
    return () => {
      cancelled = true;
      tween?.kill();
    };
  }, [errorTick]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name as keyof FormData]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  }, [errors]);

  const validateForm = useCallback((): boolean => {
    const newErrors: Partial<FormData> = {};

    if (!formData.name.trim()) {
      newErrors.name = t.contact.errorName;
    }

    if (!formData.email.trim()) {
      newErrors.email = t.contact.errorEmailRequired;
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = t.contact.errorEmailInvalid;
    }

    if (!formData.message.trim()) {
      newErrors.message = t.contact.errorMessage;
    }

    setErrors(newErrors);
    if (newErrors.name) nameRef.current?.focus();
    else if (newErrors.email) emailRef.current?.focus();
    else if (newErrors.message) messageRef.current?.focus();
    return Object.keys(newErrors).length === 0;
  }, [formData, t]);

  const handleCaptchaChange = (value: string | null) => {
    setCaptchaValue(value);
    if (value) {
      setCaptchaError("");
    }
  };

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setCaptchaError("");

    try {
      if (!TURNSTILE_SITE_KEY) {
        setCaptchaError(t.contact.captchaFailed);
        return;
      }

      let token = captchaValue;
      if (!token) {
        try {
          token = (await turnstileRef.current?.getResponsePromise()) ?? null;
        } catch {
          setCaptchaError(t.contact.captchaFailedRetry);
          return;
        }
      }

      if (!token) {
        setCaptchaError(isMobile ? t.contact.captchaCheck : t.contact.captchaFailed);
        return;
      }

      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          message: formData.message,
          token,
          website: honeypot,
        }),
      });

      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null;
        // rate_limited / captcha_failed / server_misconfigured / email_failed ...: one friendly message with a way out.
        setCaptchaError(
          body?.error === "invalid_body" || body?.error === "invalid_json"
            ? `${t.contact.errorPrefix} ${response.status}`
            : format(t.contact.errorGeneric, { email: CONTACT_EMAIL })
        );
        setErrorTick((n) => n + 1);
        return;
      }

      setIsSubmitted(true);
      setFormData({ name: "", email: "", message: "" });
    } catch {
      setCaptchaError(format(t.contact.errorGeneric, { email: CONTACT_EMAIL }));
      setErrorTick((n) => n + 1);
    } finally {
      // Turnstile tokens are single-use: always request a fresh one.
      setCaptchaValue(null);
      turnstileRef.current?.reset();
      setIsSubmitting(false);
    }
  }, [validateForm, formData, isMobile, captchaValue, honeypot, t]);

  const sendAnother = () => {
    setIsSubmitted(false);
    window.setTimeout(() => nameRef.current?.focus({ preventScroll: true }), 50);
  };

  const hasErrors = Object.values(errors).some(Boolean);
  const status = isSubmitting
    ? t.contact.statusRunning
    : isSubmitted
      ? t.contact.statusConfirmed
      : t.contact.statusIdle;
  const fieldClass = (field: keyof FormData, base: string) =>
    `${base} ${errors[field] ? styles.invalid : ""}`;

  return (
    <section className={styles.container} id="contact" data-bg="ink">
      <div className={styles.inner}>
        <div className={styles.header}>
          <span className={styles.index}>{t.contact.kicker}</span>
          <span className={styles.kicker}>{t.contact.path}</span>
        </div>
        <span className={styles.rule} aria-hidden="true" />

        <h2 className={styles.title}>
          <SplitWords as="span" text={t.contact.titleStart} className={styles.line} />
          <SplitWords as="span" text={t.contact.titleAccent} className={`${styles.line} ${styles.lineOutline}`} />
        </h2>

        <div className={styles.grid}>
          <aside className={styles.aside}>
            <p className={styles.available}>
              <span className={styles.pulse} aria-hidden="true" />
              {t.contact.ready}
            </p>
            <p className={styles.lead}>{t.contact.outline1}. {t.contact.outline2}.</p>
            <RollLink href={CONTACT_MAILTO} className={styles.email}>
              {CONTACT_EMAIL}
            </RollLink>
            <div className={styles.socials}>
              <h3 className={styles.socialsTitle}>{t.contact.socialsTitle}</h3>
              <ul className={styles.socialList}>
                {SOCIALS.map((social) => (
                  <li key={social.id}>
                    <RollLink href={social.url} className={styles.social}>
                      {social.label}
                    </RollLink>
                  </li>
                ))}
              </ul>
            </div>
            <Shape kind="half-circle" size="clamp(4rem, 9vw, 8rem)" className={styles.decor} />
          </aside>

          <div ref={stageRef} className={styles.stage} data-sent={isSubmitted || undefined} data-sending={isSubmitting || undefined}>
            <form
              onSubmit={handleSubmit}
              noValidate
              aria-label={t.contact.formLabel}
              aria-busy={isSubmitting}
              className={styles.form}
            >
              <div data-contact-fields className={styles.fields} aria-hidden={isSubmitted || undefined}>
                <h3 className={styles.formTitle}>{t.contact.terminalTitle}</h3>

                <div className={styles.field}>
                  <label className={styles.label} htmlFor={`${uid}-name`}>
                    {t.contact.nameLabel}
                  </label>
                  <input
                    ref={nameRef}
                    type="text"
                    id={`${uid}-name`}
                    name="name"
                    autoComplete="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder={t.contact.namePlaceholder}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? `${uid}-name-error` : undefined}
                    disabled={isSubmitted}
                    readOnly={isSubmitting}
                    className={fieldClass("name", styles.input)}
                  />
                  {errors.name && (
                    <p id={`${uid}-name-error`} className={styles.error}>
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className={styles.field}>
                  <label className={styles.label} htmlFor={`${uid}-email`}>
                    {t.contact.emailLabel}
                  </label>
                  <input
                    ref={emailRef}
                    type="email"
                    id={`${uid}-email`}
                    name="email"
                    inputMode="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder={t.contact.emailPlaceholder}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? `${uid}-email-error` : undefined}
                    disabled={isSubmitted}
                    readOnly={isSubmitting}
                    className={fieldClass("email", styles.input)}
                  />
                  {errors.email && (
                    <p id={`${uid}-email-error`} className={styles.error}>
                      {errors.email}
                    </p>
                  )}
                </div>

                <div className={styles.field}>
                  <label className={styles.label} htmlFor={`${uid}-message`}>
                    {t.contact.messageLabel}
                  </label>
                  <textarea
                    ref={messageRef}
                    id={`${uid}-message`}
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder={t.contact.messagePlaceholder}
                    rows={4}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? `${uid}-message-error` : undefined}
                    disabled={isSubmitted}
                    readOnly={isSubmitting}
                    className={fieldClass("message", `${styles.input} ${styles.textarea}`)}
                  />
                  {errors.message && (
                    <p id={`${uid}-message-error`} className={styles.error}>
                      {errors.message}
                    </p>
                  )}
                </div>

                <input
                  type="text"
                  name="website"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  style={{ position: "absolute", left: "-10000px", width: 1, height: 1, opacity: 0 }}
                />

                <div className={styles.actions}>
                  <div ref={shakeRef} className={styles.submitWrap}>
                    <MagneticButton type="submit" tone="paper" disabled={isSubmitting || isSubmitted} className={styles.submit}>
                      {isSubmitting ? (
                        <>
                          <span className={styles.spinner} aria-hidden="true" />
                          <span className="sr-only">{t.contact.sending}</span>
                        </>
                      ) : (
                        t.contact.send
                      )}
                    </MagneticButton>
                  </div>
                  <p className={styles.status} aria-hidden="true">
                    {status}
                  </p>
                </div>

                <div className={styles.captcha}>
                  {TURNSTILE_SITE_KEY && (
                    <Turnstile
                      ref={turnstileRef}
                      siteKey={TURNSTILE_SITE_KEY}
                      onSuccess={handleCaptchaChange}
                      onExpire={() => setCaptchaValue(null)}
                      onError={() => setCaptchaValue(null)}
                      options={{ appearance: "interaction-only", size: isMobile ? "compact" : "normal" }}
                    />
                  )}
                </div>

                {captchaError && (
                  <p className={styles.error} role="alert">
                    {captchaError}
                  </p>
                )}
              </div>
            </form>

            <svg className={styles.flight} viewBox="0 0 400 260" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
              <path
                data-flight
                d="M 30 220 C 120 40, 250 240, 370 40"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeDasharray="1000"
                strokeLinecap="round"
                opacity="0.6"
                pathLength={1000}
              />
              <g data-plane className={styles.plane}>
                <path d="M 20 0 L -16 -12 L -7 0 L -16 12 Z" fill="currentColor" />
                <path d="M 20 0 L -7 0" stroke="#C8291D" strokeWidth="1" />
              </g>
            </svg>

            <div data-contact-confirm className={styles.confirm} aria-hidden={!isSubmitted}>
              <p data-confirm-item className={styles.confirmKicker}>
                {t.contact.kicker}
              </p>
              <p className={styles.confirmTitle}>
                <span className="sr-only">{t.contact.statusConfirmed}</span>
                <span aria-hidden="true">
                  {t.contact.statusConfirmed.split(" ").map((word, i, all) => (
                    <span key={i} className={styles.wordMask}>
                      <span data-confirm-word className={styles.word}>
                        {word}
                        {i < all.length - 1 ? " " : ""}
                      </span>
                    </span>
                  ))}
                </span>
              </p>
              <p data-confirm-item className={styles.confirmBody}>
                {t.contact.success}
              </p>
              <button
                ref={againRef}
                data-confirm-item
                type="button"
                className={styles.again}
                tabIndex={isSubmitted ? 0 : -1}
                onClick={sendAnother}
              >
                {t.contact.sendAnother}
              </button>
            </div>

            <p className="sr-only" role="status" aria-live="polite">
              {status}
              {hasErrors ? ` ${t.contact.errorSummary}` : ""}
            </p>
          </div>
        </div>

        <p className={styles.footerLine}>{t.contact.endOfTransmission}</p>
      </div>
    </section>
  );
});

ContactForm.displayName = "ContactForm";

export default ContactForm;
