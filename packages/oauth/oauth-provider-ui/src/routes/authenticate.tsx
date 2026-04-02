import { Trans } from '@lingui/react/macro'
import { ReactNode, useEffect, useState } from 'react'
import { OAuthPromptMode } from '@atproto/oauth-types'
import { ResetPasswordView } from '#/components/reset-password-view'
import { SignInView } from '#/components/sign-in-view.tsx'
import { SignUpView } from '#/components/sign-up-view.tsx'
import { WelcomeView } from '#/components/welcome-view.tsx'
import { useCustomizationData } from '#/contexts/customization.tsx'
import { useSessionContext } from '#/contexts/session'

enum View {
  Welcome,
  SignUp,
  SignIn,
  ResetPassword,
  Authenticated,
}

// @NOTE We do not want to use a router here because we do not want any change
// in the view to be reflected as a browser navigation.
export function Authenticate({
  skipWelcomeScreen = false,
  promptMode,
  loginHint,
  onCancel,
  children,
}: {
  skipWelcomeScreen?: boolean
  promptMode?: OAuthPromptMode
  loginHint?: string
  onCancel?: () => void
  children: ReactNode
}): ReactNode {
  const { availableUserDomains } = useCustomizationData()
  const canSignUp = !skipWelcomeScreen && Boolean(availableUserDomains?.length)

  const [view, setView] = useState<View>(() => {
    if (promptMode === 'create' && canSignUp) {
      return View.SignUp
    }

    if (skipWelcomeScreen || !canSignUp) {
      return View.SignIn
    }

    return View.Welcome
  })

  const [resetPasswordHint, setResetPasswordHint] = useState<
    string | undefined
  >(undefined)

  const {
    sessions,
    session,
    setSession,
    doValidateNewHandle,
    doSignUp,
    doSignIn,
    doInitiatePasswordReset,
    doConfirmResetPassword,
  } = useSessionContext()

  const homeView = !canSignUp || sessions.length ? View.SignIn : View.Welcome
  const showHome = () => setView(homeView)
  const showSignUpIfAllowed = canSignUp ? () => setView(View.SignUp) : undefined

  // Fool-proofing
  useEffect(() => {
    if (view === View.SignUp && !canSignUp) setView(homeView)
  }, [view, homeView, !canSignUp])
  useEffect(() => {
    if (view === View.Authenticated) {
      if (!session) setView(homeView)
      else if (session.loginRequired) setView(View.SignIn)
    }
  }, [view, homeView, !session])
  useEffect(() => {
    if (view === View.Welcome && homeView !== View.Welcome) setView(homeView)
  }, [view, homeView])
  useEffect(() => {
    if (
      view === View.SignIn &&
      session != null &&
      session.loginRequired === false
    ) {
      setView(View.Authenticated)
    }
  }, [view, session])

  if (view === View.Welcome) {
    return (
      <WelcomeView
        onSignIn={() => setView(View.SignIn)}
        onSignUp={showSignUpIfAllowed}
        onCancel={onCancel}
      />
    )
  }

  if (view === View.SignUp) {
    return (
      <SignUpView
        onValidateNewHandle={doValidateNewHandle}
        onBack={showHome}
        onDone={doSignUp}
      />
    )
  }

  if (view === View.ResetPassword) {
    return (
      <ResetPasswordView
        emailDefault={resetPasswordHint}
        onresetPasswordRequest={doInitiatePasswordReset}
        onResetPasswordConfirm={doConfirmResetPassword}
        onBack={showHome}
      />
    )
  }

  if (view === View.SignIn || !session || session.loginRequired) {
    return (
      <SignInView
        loginHint={loginHint}
        sessions={sessions}
        session={session}
        setSession={setSession}
        onSignIn={doSignIn}
        onSignUp={showSignUpIfAllowed}
        onBack={homeView === View.SignIn ? onCancel : showHome}
        backLabel={homeView === View.SignIn ? <Trans>Cancel</Trans> : undefined}
        onForgotPassword={(email) => {
          setView(View.ResetPassword)
          setResetPasswordHint(email)
        }}
      />
    )
  }

  return children
}
