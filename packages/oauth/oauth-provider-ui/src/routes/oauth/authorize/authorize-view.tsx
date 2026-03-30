import { AuthorizeData } from '#/hydration-data.js'
import { Trans, useLingui } from '@lingui/react/macro'
import { useCallback, useEffect, useState } from 'react'
import { OAuthPromptMode } from '@atproto/oauth-types'
import { useCustomizationData } from '#/contexts/customization.tsx'
import { useSessions } from '#/contexts/sessions.tsx'
import { useBoundDispatch } from '#/hooks/use-bound-dispatch.ts'
import {
  LayoutTitlePage,
  LayoutTitlePageProps,
} from '#/layouts/layout-title-page.tsx'
import { Override } from '#/lib/util.ts'
import { ConsentView } from './consent/consent-view.tsx'
import { ResetPasswordView } from './reset-password/reset-password-view.tsx'
import { SignInView } from './sign-in/sign-in-view.tsx'
import { SignUpView } from './sign-up/sign-up-view.tsx'
import { WelcomeView } from './welcome/welcome-view.tsx'

export type AuthorizeViewProps = Override<
  LayoutTitlePageProps,
  {
    authorizeData: AuthorizeData
  }
>

enum View {
  Welcome,
  SignUp,
  SignIn,
  ResetPassword,
  Consent,
  Done,
}

function getInitialView(
  promptMode: OAuthPromptMode | undefined,
  canSignUp: boolean,
  forceSignIn: boolean,
  hasInitialSessions: boolean,
): (typeof View)[keyof typeof View] {
  if (promptMode === 'create' && canSignUp) {
    return View.SignUp
  } else if (forceSignIn) {
    return View.SignIn
  } else if (!canSignUp || hasInitialSessions) {
    return View.SignIn
  }

  return View.Welcome
}

export function AuthorizeView({
  authorizeData,

  // LayoutTitlePage
  ...props
}: AuthorizeViewProps) {
  const { t } = useLingui()
  const { availableUserDomains } = useCustomizationData()
  const { hasInitialSessions } = useSessions()

  const forceSignIn = authorizeData.loginHint != null

  const hasAvailableUserDomains = Boolean(availableUserDomains?.length)
  const canSignUp = !forceSignIn && hasAvailableUserDomains

  const initialView = getInitialView(
    authorizeData.promptMode,
    hasAvailableUserDomains,
    forceSignIn,
    hasInitialSessions,
  )

  const [view, setView] = useState<View>(initialView)

  const showDone = useBoundDispatch(setView, View.Done)
  const showSignIn = useBoundDispatch(setView, View.SignIn)
  const showResetPassword = useBoundDispatch(setView, View.ResetPassword)
  const showSignUp = useBoundDispatch(setView, View.SignUp)
  const showConsent = useBoundDispatch(setView, View.Consent)

  const [resetPasswordHint, setResetPasswordHint] = useState<
    string | undefined
  >(undefined)

  const {
    sessions,
    selectSub,
    doValidateNewHandle,
    doSignUp,
    doSignIn,
    doInitiatePasswordReset,
    doConfirmResetPassword,
    doConsent,
    doReject,
  } = useSessions()

  const homeView = !canSignUp || sessions.length ? View.SignIn : View.Welcome
  const showHome = useBoundDispatch(setView, homeView)
  const showSignUpIfAllowed = canSignUp ? showSignUp : undefined

  const performRedirect = useCallback(
    (url: string) => {
      // @TODO At this point, the request cannot be accepted/rejected anymore.
      // We should probably change the app's state to something that indicates
      // that in order to improve UX in case the user comes back to the app.
      // This is currently ensured by the backend (through back-forward cache
      // busting) but handling it here would provide a better UX since the
      // backend will remove (and prevent access) to accepted/rejected requests
      // data, while the back-forward cache remembers them.

      window.location.href = url
      setTimeout(showDone)
    },
    [showDone],
  )

  const doConsentAndRedirect = useCallback(
    async (...args: Parameters<typeof doConsent>) => {
      const { url } = await doConsent(...args)
      performRedirect(url)
    },
    [doConsent, performRedirect],
  )

  const doRejectAndRedirect = useCallback(
    async (...args: Parameters<typeof doReject>) => {
      const { url } = await doReject(...args)
      performRedirect(url)
    },
    [doReject, performRedirect],
  )

  // Navigate when the user signs-in (selects a new session)
  const session = sessions.find((s) => s.selected && !s.loginRequired)
  useEffect(() => {
    if (session) {
      if (session.consentRequired) showConsent()
      else doConsentAndRedirect(session.account.sub)
    }
  }, [session, doConsentAndRedirect, showConsent])

  // Fool-proofing
  useEffect(() => {
    if (view === View.SignUp && !canSignUp) setView(homeView)
  }, [view, homeView, !canSignUp])
  useEffect(() => {
    if (view === View.Consent && !session) setView(homeView)
  }, [view, homeView, !session])
  useEffect(() => {
    if (view === View.Welcome && homeView !== View.Welcome) setView(homeView)
  }, [view, homeView])

  if (view === View.Welcome) {
    return (
      <WelcomeView
        {...props}
        onSignIn={showSignIn}
        onSignUp={showSignUpIfAllowed}
        onCancel={doRejectAndRedirect}
      />
    )
  }

  if (view === View.SignUp) {
    return (
      <SignUpView
        {...props}
        onValidateNewHandle={doValidateNewHandle}
        onBack={showHome}
        onDone={doSignUp}
      />
    )
  }

  if (view === View.ResetPassword) {
    return (
      <ResetPasswordView
        {...props}
        emailDefault={resetPasswordHint}
        onresetPasswordRequest={doInitiatePasswordReset}
        onResetPasswordConfirm={doConfirmResetPassword}
        onBack={showHome}
      />
    )
  }

  if (view === View.SignIn) {
    return (
      <SignInView
        {...props}
        loginHint={authorizeData.loginHint}
        sessions={sessions}
        selectSub={selectSub}
        onSignIn={doSignIn}
        onSignUp={showSignUpIfAllowed}
        onBack={homeView === View.SignIn ? doRejectAndRedirect : showHome}
        backLabel={homeView === View.SignIn ? t`Cancel` : undefined}
        onForgotPassword={(email) => {
          showResetPassword()
          setResetPasswordHint(email)
        }}
      />
    )
  }

  if (view === View.Consent) {
    // TypeSafety: should never be null here
    if (!session) return null

    return (
      <ConsentView
        {...props}
        clientId={authorizeData.clientId}
        clientMetadata={authorizeData.clientMetadata}
        clientTrusted={authorizeData.clientTrusted}
        clientFirstParty={authorizeData.clientFirstParty}
        permissionSets={authorizeData.permissionSets}
        account={session.account}
        scope={authorizeData.scope}
        onConsent={(scope) => doConsentAndRedirect(session.account.sub, scope)}
        onReject={doRejectAndRedirect}
        onBack={
          forceSignIn
            ? undefined
            : () => {
                selectSub(null)
                showHome()
              }
        }
      />
    )
  }

  if (view === View.Done) {
    return (
      <LayoutTitlePage {...props} title={props.title ?? t`Login complete`}>
        <Trans>You are being redirected...</Trans>
      </LayoutTitlePage>
    )
  }

  // Fool-proofing
  throw new Error('Unexpected application state')
}
