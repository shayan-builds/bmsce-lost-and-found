import React, { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { fadeUp, scaleIn, staggerContainer } from '../../lib/motion'
import { supabase } from '../../lib/supabase'
import { Mail, Lock, UserRound, AlertTriangle, ShieldCheck } from 'lucide-react'
import heroImage from '../../assets/lost-belongings.png.webp'

export interface LoginScreenProps {
  initialError?: string
}

type AuthMode = 'signIn' | 'signUp'

export const LoginScreen: React.FC<LoginScreenProps> = ({ initialError }) => {
  const [mode, setMode] = useState<AuthMode>('signIn')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [authError, setAuthError] = useState<string | null>(initialError || null)
  const [confirmationMessage, setConfirmationMessage] = useState<string | null>(null)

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
      <svg className="login-page-decoration" aria-hidden="true" focusable="false" viewBox="0 0 1000 700" preserveAspectRatio="none">
        <path d="M0 55 100 0 150 85 62 132Z" fill="#FFAA00" fillOpacity=".08" />
        <path d="m1000 40-100 44-20-74 120-10Z" fill="#E3301E" fillOpacity=".08" />
        <path d="m0 700 0-110 118 44-52 66Z" fill="#E3301E" fillOpacity=".07" />
        <path d="m1000 700-125-22 72-95 53 28Z" fill="#FFAA00" fillOpacity=".08" />
        <path d="M-40 245c150-80 270-68 380 12s205 85 318 10 227-80 382-20M-30 282c145-77 268-65 370 10s206 83 318 10 228-78 380-20" fill="none" stroke="#fff" strokeOpacity=".05" strokeWidth="1.5" />
      </svg>
      <motion.section className="login-layout" aria-label="BMSCE Lost and Found sign in" variants={scaleIn} initial="hidden" animate="visible">
        <aside className="login-promo">
          <motion.img className="login-promo-image slow-float" src={heroImage} alt="" aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7 }} />
          <div className="login-promo-copy">
            <h2>We&apos;ve got you.</h2>
            <p>Report lost property or claim found items across every block of the campus.</p>
          </div>
        </aside>

        <section className="login-form-panel" aria-label={mode === 'signIn' ? 'Sign in' : 'Create account'}>
          <motion.div className="login-content" variants={staggerContainer} initial="hidden" animate="visible">
            <motion.h1 className="login-welcome" variants={fadeUp}><span>{mode === 'signIn' ? 'Welcome back to' : 'Join'}</span><span>BMSCE Lost &amp; Found</span></motion.h1>
            <motion.p className="login-subtitle" variants={fadeUp}>Use your @bmsce.ac.in account. Email confirmation may be required.</motion.p>

            <div className="login-demo-grid" role="group" aria-label="Authentication mode">
              <button type="button" aria-pressed={mode === 'signIn'} onClick={() => changeMode('signIn')}>Sign In</button>
              <button type="button" aria-pressed={mode === 'signUp'} onClick={() => changeMode('signUp')}>Create Account</button>
            </div>

            <motion.form className="login-form" variants={staggerContainer} onSubmit={handleSubmit} noValidate>
              {mode === 'signUp' && <>
                <motion.label variants={fadeUp} htmlFor="login-name">Name</motion.label>
                <motion.div variants={fadeUp} className="login-input-wrap">
                  <UserRound size={16} aria-hidden="true" />
                  <input id="login-name" type="text" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" placeholder="Your name" aria-label="Name" />
                </motion.div>
              </>}

              <motion.label variants={fadeUp} htmlFor="login-email">Email</motion.label>
              <motion.div variants={fadeUp} className={`login-input-wrap${authError ? ' has-error' : ''}`}>
                <Mail size={16} aria-hidden="true" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(event) => { setEmail(event.target.value); if (authError) setAuthError(null) }}
                  placeholder="yourname.dept@bmsce.ac.in"
                  autoComplete="email"
                  required
                  aria-invalid={Boolean(authError)}
                  aria-describedby={authError ? 'login-error' : undefined}
                />
              </motion.div>

              <motion.label variants={fadeUp} htmlFor="login-password">Password</motion.label>
              <motion.div variants={fadeUp} className={`login-input-wrap${authError ? ' has-error' : ''}`}>
                <Lock size={16} aria-hidden="true" />
                <input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(event) => { setPassword(event.target.value); if (authError) setAuthError(null) }}
                  autoComplete={mode === 'signIn' ? 'current-password' : 'new-password'}
                  required
                  aria-invalid={Boolean(authError)}
                  aria-describedby={authError ? 'login-error' : undefined}
                />
              </motion.div>

              {authError && <motion.div key={authError} initial={{ opacity: 0, x: 0 }} animate={{ opacity: 1, x: [0, -5, 5, -3, 0] }} transition={{ duration: 0.35 }} id="login-error" role="alert" className="login-error"><AlertTriangle size={14} aria-hidden="true" /><span>{authError}</span></motion.div>}
              {confirmationMessage && <p role="status" className="login-policy"><ShieldCheck size={13} aria-hidden="true" />{confirmationMessage}</p>}

              <motion.button variants={fadeUp} whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} type="submit" disabled={!email || !password || loading || (mode === 'signUp' && !name.trim())} className="login-primary">
                {loading ? (mode === 'signIn' ? 'Signing In…' : 'Creating Account…') : mode === 'signIn' ? 'Sign In to Campus Hub' : 'Create Account'}
              </motion.button>
            </motion.form>

            <motion.p className="login-policy" variants={fadeUp}><ShieldCheck size={13} aria-hidden="true" />Your email address must be confirmed before it is treated as verified.</motion.p>
          </motion.div>
        </section>
      </motion.section>
    </main>
  )
}

export default LoginScreen
