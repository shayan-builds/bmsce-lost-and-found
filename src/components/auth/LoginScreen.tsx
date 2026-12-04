import React, { useEffect, useState } from "react"
import { motion, AnimatePresence, useReducedMotion } from "motion/react"
import { fadeUp, scaleIn, staggerContainer } from "../../lib/motion"
import { supabase } from "../../lib/supabase"
import { Mail, Lock, UserRound, AlertTriangle, ShieldCheck } from "lucide-react"
import heroImage from "../../assets/lost-belongings.png.webp"

export interface LoginScreenProps {
  initialError?: string
}

type AuthMode = "signIn" | "signUp"

const tabVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.35,
      ease: [0.22, 1, 0.36, 1],
      staggerChildren: 0.07,
      delayChildren: 0.06,
    },
  },
}

const fieldVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0 },
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ initialError }) => {
  const reduceMotion = useReducedMotion()
  const staticVariants = {
    hidden: { opacity: 1, y: 0 },
    visible: { opacity: 1, y: 0 },
  }
  const activeTabVariants = reduceMotion ? staticVariants : tabVariants
  const activeFieldVariants = reduceMotion ? staticVariants : fieldVariants
  const activeFadeUp = reduceMotion ? staticVariants : fadeUp
  const [mode, setMode] = useState<AuthMode>("signIn")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [authError, setAuthError] = useState<string | null>(
    initialError || null,
  )
  const [confirmationMessage, setConfirmationMessage] = useState<string | null>(
    null,
  )

  useEffect(() => {
    setAuthError(initialError || null)
  }, [initialError])

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setAuthError(null)
    setConfirmationMessage(null)

    const cleanEmail = email.trim().toLowerCase()
    if (!cleanEmail.endsWith('@bmsce.ac.in')) {
      setAuthError('Please use your @bmsce.ac.in email address.')
      return
    }
    if (mode === 'signUp' && !name.trim()) {
      setAuthError('Please enter your name to create an account.')
      return
    }

    setLoading(true)
    try {
      if (mode === 'signUp') {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { data: { full_name: name.trim() } },
        })

        if (error) throw error
        if (!data.session) {
          setConfirmationMessage('Check your BMSCE inbox to confirm your email, then sign in.')
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        })
        if (error) throw error
        if (!data.session || !data.user) {
          console.warn('[auth] Sign-in returned without an authenticated session', {
            stage: 'sign_in',
            sessionPresent: Boolean(data.session),
            userPresent: Boolean(data.user),
          })
          throw new Error('Sign-in did not create an active session. Check that the email is confirmed, then try again.')
        }
        console.info('[auth] Sign-in succeeded', { stage: 'sign_in', sessionPresent: true })
      }
    } catch (error) {
      const code = typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string'
        ? error.code
        : undefined
      console.error('[auth] Sign-in request failed', { stage: 'sign_in', code })
      setAuthError(error instanceof Error ? error.message : 'Authentication failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const changeMode = (nextMode: AuthMode) => {
    setMode(nextMode)
    setAuthError(null)
    setConfirmationMessage(null)
  }

  return (
    <main className="login-page">
      <svg
        className="login-page-decoration"
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 1000 700"
        preserveAspectRatio="none"
      >
        <motion.path
          className="login-decoration-shape"
          animate={
            reduceMotion
              ? {}
              : {
                  d: [
                    "M0 55 100 0 150 85 62 132Z",
                    "M10 60 110 10 160 95 72 142Z",
                    "M0 55 100 0 150 85 62 132Z",
                  ],
                }
          }
          transition={
            reduceMotion
              ? {}
              : { duration: 8, repeat: Infinity, ease: "linear" }
          }
          fill="#FFAA00"
          fillOpacity=".08"
        />
        <motion.path
          className="login-decoration-shape"
          animate={
            reduceMotion
              ? {}
              : {
                  d: [
                    "m1000 40-100 44-20-74 120-10Z",
                    "m1000 50-110 54-30-84 130-20Z",
                    "m1000 40-100 44-20-74 120-10Z",
                  ],
                }
          }
          transition={
            reduceMotion
              ? {}
              : { duration: 10, repeat: Infinity, ease: "linear", delay: 1 }
          }
          fill="#E3301E"
          fillOpacity=".08"
        />
        <path d="m0 700 0-110 118 44-52 66Z" fill="#E3301E" fillOpacity=".07" />
        <path
          d="m1000 700-125-22 72-95 53 28Z"
          fill="#FFAA00"
          fillOpacity=".08"
        />
        <path
          d="M-40 245c150-80 270-68 380 12s205 85 318 10 227-80 382-20M-30 282c145-77 268-65 370 10s206 83 318 10 228-78 380-20"
          fill="none"
          stroke="#fff"
          strokeOpacity=".05"
          strokeWidth="1.5"
        />
      </svg>
      <motion.section
        className="login-layout"
        aria-label="BMSCE Lost and Found sign in"
        variants={reduceMotion ? staticVariants : scaleIn}
        initial={reduceMotion ? false : "hidden"}
        animate="visible"
      >
        <aside className="login-promo">
          <motion.img
            className="login-promo-image slow-float"
            src={heroImage}
            alt=""
            aria-hidden="true"
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.8,
              ease: [0.22, 1, 0.36, 1],
            }}
          />
          <div className="login-promo-copy">
            <motion.h2
              variants={reduceMotion ? staticVariants : fadeUp}
              className="login-promo-heading"
            >
              We&apos;ve got you.
            </motion.h2>
            <motion.p
              variants={reduceMotion ? staticVariants : fadeUp}
              className="login-promo-tagline"
            >
              Lost something? Found something? Let&rsquo;s bring it home.
            </motion.p>
            <motion.p
              variants={reduceMotion ? staticVariants : fadeUp}
              className="login-promo-support"
            >
              Your campus, connected through the things we find and the people
              we help.
            </motion.p>
          </div>
        </aside>

        <section
          className="login-form-panel"
          aria-label={mode === "signIn" ? "Sign in" : "Create account"}
        >
          <motion.div
            className="login-content"
            variants={reduceMotion ? staticVariants : staggerContainer}
            initial={reduceMotion ? false : "hidden"}
            animate="visible"
          >
            <motion.h1
              className="login-welcome"
              variants={reduceMotion ? staticVariants : fadeUp}
            >
              <span>{mode === "signIn" ? "Welcome back to" : "Join"}</span>
              <span>BMSCE Lost &amp; Found</span>
            </motion.h1>
            <motion.p
              className="login-subtitle"
              variants={reduceMotion ? staticVariants : fadeUp}
            >
              Use your @bmsce.ac.in account. Email confirmation may be required.
            </motion.p>

            <div
              className="login-demo-grid"
              role="group"
              aria-label="Authentication mode"
            >
              <motion.button
                whileHover={reduceMotion ? undefined : { scale: 1.02 }}
                whileTap={reduceMotion ? undefined : { scale: 0.96 }}
                type="button"
                aria-pressed={mode === "signIn"}
                onClick={() => changeMode("signIn")}
                className={`login-mode-tab ${
                  mode === "signIn" ? "login-mode-tab-active" : ""
                }`}
              >
                Sign In
              </motion.button>
              <motion.button
                whileHover={reduceMotion ? undefined : { scale: 1.02 }}
                whileTap={reduceMotion ? undefined : { scale: 0.96 }}
                type="button"
                aria-pressed={mode === "signUp"}
                onClick={() => changeMode("signUp")}
                className={`login-mode-tab ${
                  mode === "signUp" ? "login-mode-tab-active" : ""
                }`}
              >
                Create Account
              </motion.button>
            </div>

            <AnimatePresence mode="wait">
              <motion.form
                key={mode}
                className="login-form"
                variants={activeTabVariants}
                initial={reduceMotion ? false : "hidden"}
                animate="visible"
                exit={reduceMotion ? undefined : "hidden"}
                transition={reduceMotion ? { duration: 0 } : undefined}
                onSubmit={handleSubmit}
                noValidate
              >
                {mode === "signUp" && (
                  <motion.div variants={activeFieldVariants}>
                    <motion.label
                      variants={activeFieldVariants}
                      htmlFor="login-name"
                    >
                      Name
                    </motion.label>
                    <motion.div
                      variants={activeFieldVariants}
                      className="login-input-wrap"
                    >
                      <UserRound size={16} aria-hidden="true" />
                      <input
                        id="login-name"
                        type="text"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        autoComplete="name"
                        placeholder="Your name"
                        aria-label="Name"
                      />
                    </motion.div>
                  </motion.div>
                )}

                <motion.label
                  variants={activeFieldVariants}
                  htmlFor="login-email"
                >
                  Email
                </motion.label>
                <motion.div
                  variants={activeFieldVariants}
                  className={`login-input-wrap${authError ? " has-error" : ""}`}
                >
                  <Mail size={16} aria-hidden="true" />
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value)
                      if (authError) setAuthError(null)
                    }}
                    placeholder="yourname.dept@bmsce.ac.in"
                    autoComplete="email"
                    required
                    aria-invalid={Boolean(authError)}
                    aria-describedby={authError ? "login-error" : undefined}
                  />
                </motion.div>

                <motion.label
                  variants={activeFieldVariants}
                  htmlFor="login-password"
                >
                  Password
                </motion.label>
                <motion.div
                  variants={activeFieldVariants}
                  className={`login-input-wrap${authError ? " has-error" : ""}`}
                >
                  <Lock size={16} aria-hidden="true" />
                  <input
                    id="login-password"
                    type="password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value)
                      if (authError) setAuthError(null)
                    }}
                    autoComplete={
                      mode === "signIn" ? "current-password" : "new-password"
                    }
                    required
                    aria-invalid={Boolean(authError)}
                    aria-describedby={authError ? "login-error" : undefined}
                  />
                </motion.div>

                {authError && (
                  <motion.div
                    key={authError}
                    initial={reduceMotion ? false : { opacity: 0, x: 0 }}
                    animate={
                      reduceMotion
                        ? { opacity: 1 }
                        : { opacity: 1, x: [0, -5, 5, -3, 0] }
                    }
                    transition={{ duration: reduceMotion ? 0 : 0.35 }}
                    id="login-error"
                    role="alert"
                    className="login-error"
                  >
                    <AlertTriangle size={14} aria-hidden="true" />
                    <span>{authError}</span>
                  </motion.div>
                )}
                {confirmationMessage && (
                  <p role="status" className="login-policy">
                    <ShieldCheck size={13} aria-hidden="true" />
                    {confirmationMessage}
                  </p>
                )}

                <motion.button
                  variants={activeFadeUp}
                  whileHover={reduceMotion ? undefined : { y: -3 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                  type="submit"
                  disabled={
                    !email ||
                    !password ||
                    loading ||
                    (mode === "signUp" && !name.trim())
                  }
                  className="login-primary"
                >
                  {loading
                    ? mode === "signIn"
                      ? "Signing In…"
                      : "Creating Account…"
                    : mode === "signIn"
                      ? "Sign In to Campus Hub"
                      : "Create Account"}
                </motion.button>
              </motion.form>
            </AnimatePresence>

            <motion.p className="login-policy" variants={fadeUp}>
              <ShieldCheck size={13} aria-hidden="true" />
              Your email address must be confirmed before it is treated as
              verified.
            </motion.p>
          </motion.div>
        </section>
      </motion.section>
    </main>
  )
}

export default LoginScreen
