import React, { useEffect, useState } from "react"
import { supabase } from "../../lib/supabase"
import { Mail, Lock, UserRound, AlertTriangle, ShieldCheck } from "lucide-react"
import heroImage from "../../assets/lost-belongings.png.webp"
import Brand from "../common/Brand"
import Button from "../common/Button"
import ThemeToggle from "../common/ThemeToggle"

export interface LoginScreenProps {
  initialError?: string
}

type AuthMode = "signIn" | "signUp"

export const LoginScreen: React.FC<LoginScreenProps> = ({ initialError }) => {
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
    if (!cleanEmail.endsWith("@bmsce.ac.in")) {
      setAuthError("Please use your @bmsce.ac.in email address.")
      return
    }
    if (mode === "signUp" && !name.trim()) {
      setAuthError("Please enter your name to create an account.")
      return
    }

    setLoading(true)
    try {
      if (mode === "signUp") {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { data: { full_name: name.trim() } },
        })

        if (error) throw error
        if (!data.session) {
          setConfirmationMessage(
            "Check your BMSCE inbox to confirm your email, then sign in.",
          )
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        })
        if (error) throw error
        if (!data.session || !data.user) {
          console.warn(
            "[auth] Sign-in returned without an authenticated session",
            {
              stage: "sign_in",
              sessionPresent: Boolean(data.session),
              userPresent: Boolean(data.user),
            },
          )
          throw new Error(
            "Sign-in did not create an active session. Check that the email is confirmed, then try again.",
          )
        }
        console.info("[auth] Sign-in succeeded", {
          stage: "sign_in",
          sessionPresent: true,
        })
      }
    } catch (error) {
      const code =
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        typeof error.code === "string"
          ? error.code
          : undefined
      console.error("[auth] Sign-in request failed", { stage: "sign_in", code })
      setAuthError(
        error instanceof Error
          ? error.message
          : "Authentication failed. Please try again.",
      )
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
      <section className="login-layout" aria-label="BMSCE Lost & Found">
        <aside className="login-promo" aria-labelledby="login-promo-title">
          <img className="login-promo-image" src={heroImage} alt="" />
          <div className="login-promo-copy">
            <p className="login-promo-kicker">BMSCE campus service</p>
            <h2 id="login-promo-title">Lost something on campus?</h2>
            <p>
              Report lost property or claim found items across the BMSCE campus.
            </p>
          </div>
        </aside>

        <section className="login-form-panel" aria-labelledby="login-title">
          <header className="login-topbar">
            <Brand subtitle="Campus Lost & Found" />
            <ThemeToggle />
          </header>

          <div className="login-content">
            <p className="login-eyebrow">Student portal</p>
            <h1 className="login-welcome" id="login-title">
              {mode === "signIn" ? "Sign in" : "Create your account"}
            </h1>
            <p className="login-subtitle">
              Use your @bmsce.ac.in email. Email confirmation may be required.
            </p>

            <div
              className="login-demo-grid"
              role="group"
              aria-label="Authentication mode"
            >
              <button
                type="button"
                aria-pressed={mode === "signIn"}
                onClick={() => changeMode("signIn")}
              >
                Sign in
              </button>
              <button
                type="button"
                aria-pressed={mode === "signUp"}
                onClick={() => changeMode("signUp")}
              >
                Create account
              </button>
            </div>

            <form
              className="login-form"
              onSubmit={handleSubmit}
              noValidate
              aria-busy={loading}
            >
              {mode === "signUp" && (
                <div className="login-field">
                  <label htmlFor="login-name">Name</label>
                  <div className="login-input-wrap">
                    <UserRound size={18} aria-hidden="true" />
                    <input
                      id="login-name"
                      type="text"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      autoComplete="name"
                      placeholder="Your name"
                      required
                    />
                  </div>
                </div>
              )}

              <div className="login-field">
                <label htmlFor="login-email">BMSCE email</label>
                <div
                  className={
                    "login-input-wrap" + (authError ? " has-error" : "")
                  }
                >
                  <Mail size={18} aria-hidden="true" />
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value)
                      if (authError) setAuthError(null)
                    }}
                    placeholder="name@bmsce.ac.in"
                    autoComplete="email"
                    required
                    aria-invalid={Boolean(authError)}
                    aria-describedby={authError ? "login-error" : undefined}
                  />
                </div>
              </div>

              <div className="login-field">
                <label htmlFor="login-password">Password</label>
                <div
                  className={
                    "login-input-wrap" + (authError ? " has-error" : "")
                  }
                >
                  <Lock size={18} aria-hidden="true" />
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
                </div>
              </div>

              {authError && (
                <div id="login-error" role="alert" className="login-error">
                  <AlertTriangle size={16} aria-hidden="true" />
                  <span>{authError}</span>
                </div>
              )}
              {confirmationMessage && (
                <p role="status" className="login-confirmation">
                  <ShieldCheck size={16} aria-hidden="true" />
                  {confirmationMessage}
                </p>
              )}

              <Button
                type="submit"
                disabled={
                  !email ||
                  !password ||
                  loading ||
                  (mode === "signUp" && !name.trim())
                }
                loading={loading}
                wide
                size="lg"
                className="login-primary"
              >
                {loading
                  ? mode === "signIn"
                    ? "Signing in"
                    : "Creating account"
                  : mode === "signIn"
                    ? "Sign in"
                    : "Create account"}
              </Button>
            </form>

            <p className="login-policy">
              <ShieldCheck size={16} aria-hidden="true" />
              Your email address must be confirmed before it is treated as
              verified.
            </p>
          </div>
        </section>
      </section>
    </main>
  )
}

export default LoginScreen
