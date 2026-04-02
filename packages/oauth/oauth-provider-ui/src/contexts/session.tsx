import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react'
import { useErrorBoundary } from 'react-error-boundary'
import type {
  Account,
  ConfirmResetPasswordInput,
  InitiatePasswordResetInput,
  SignInInput,
  SignOutInput,
  SignUpInput,
  VerifyHandleAvailabilityInput,
} from '@atproto/oauth-provider-api'
import { Session } from '@atproto/oauth-provider-api'
import { Api, UnknownRequestUriError } from '#/lib/api.ts'
import { upsert } from '#/lib/util.ts'
import { useCurrentLocale } from '#/locales/locale-provider'

export type SessionWithToken = Session & {
  ephemeralToken?: string
}

type SessionValue = {
  sessions: readonly Session[]
  session: Session | null
  setSession: (session: Pick<Session, 'account'> | null) => void

  api: Api

  doSignIn: (data: Omit<SignInInput, 'locale'>) => Promise<void>
  doSignOut: (data: SignOutInput) => Promise<void>
  doInitiatePasswordReset: (
    data: Omit<InitiatePasswordResetInput, 'locale'>,
  ) => Promise<void>
  doConfirmResetPassword: (data: ConfirmResetPasswordInput) => Promise<void>
  doValidateNewHandle: (data: VerifyHandleAvailabilityInput) => Promise<void>
  doSignUp: (data: Omit<SignUpInput, 'locale'>) => Promise<void>
  doConsent: (
    sub: string,
    scope?: string | undefined,
  ) => Promise<{ url: string }>
  doReject: () => Promise<{ url: string }>
}

const SessionContext = createContext<null | SessionValue>(null)

export function SessionProvider({
  children,
  initialSessions,
  initialSelected,
}: {
  children: ReactNode
  initialSessions: readonly Session[]
  initialSelected?: string
}) {
  const [api] = useState(() => new Api())
  const [current, setCurrent] = useState(() =>
    initialSessions.some((s) => s.account.sub === initialSelected)
      ? initialSelected
      : null,
  )
  const [sessions, setSessions] =
    useState<readonly SessionWithToken[]>(initialSessions)

  const locale = useCurrentLocale()

  const upsertSession = useCallback(
    ({
      account,
      ephemeralToken,
      // The server will tell us if the user needs to consent to the
      // authorization. Defaults to true in case of sign-ups
      consentRequired = true,
      // When a new session is inserted, it is assumed that the user just
      // created the session, and therefore, login is not required.
      loginRequired = false,
    }: { account: Account } & Partial<SessionWithToken>) => {
      const session: SessionWithToken = {
        account,
        ephemeralToken,
        loginRequired,
        consentRequired,
      }

      setCurrent(account.sub)
      setSessions((sessions) =>
        upsert(sessions, session, (s) => s.account.sub === account.sub),
      )
    },
    [setCurrent, setSessions],
  )

  const doSignIn = useSafeCallback(
    async (data: Omit<SignInInput, 'locale'>) => {
      const response = await api.fetch('POST', '/sign-in', { ...data, locale })
      upsertSession(response)
    },
    [api, locale, upsertSession],
  )

  const doInitiatePasswordReset = useSafeCallback(
    async (data: Omit<InitiatePasswordResetInput, 'locale'>) => {
      await api.fetch('POST', '/reset-password-request', { ...data, locale })
    },
    [api, locale],
  )

  const doConfirmResetPassword = useSafeCallback(
    async (data: ConfirmResetPasswordInput) => {
      await api.fetch('POST', '/reset-password-confirm', data)
    },
    [api],
  )

  const doValidateNewHandle = useSafeCallback(
    async (data: VerifyHandleAvailabilityInput) => {
      await api.fetch('POST', '/verify-handle-availability', data)
    },
    [api],
  )

  const doSignUp = useSafeCallback(
    async (data: Omit<SignUpInput, 'locale'>) => {
      const response = await api.fetch('POST', '/sign-up', { ...data, locale })
      upsertSession(response)
    },
    [api, locale, upsertSession],
  )

  const doSignOut = useSafeCallback(
    async ({ sub }: SignOutInput) => {
      await api.fetch('POST', '/sign-out', { sub })
      setSessions((sessions) => sessions.filter((s) => s.account.sub !== sub))
      setCurrent((sessions) => (sessions === sub ? null : sessions))
    },
    [api],
  )

  const doConsent = useSafeCallback(
    async (sub: string, scope?: string) => {
      // If "remember me" was unchecked, we need to use the ephemeral token to
      // authenticate the request.
      const bearer = sessions.find((s) => s.account.sub === sub)?.ephemeralToken
      return api.fetch('POST', '/consent', { sub, scope }, { bearer })
    },
    [api, sessions],
  )

  const doReject = useSafeCallback(async () => {
    return api.fetch('POST', '/reject', {})
  }, [api])

  const session = useMemo(() => {
    return current
      ? sessions.find((s) => s.account.sub === current) ?? null
      : null
  }, [sessions, current])

  const setSession = useCallback(
    (session: { account: Account } | null) => {
      setCurrent(
        session && sessions.some((s) => s.account.sub === session.account.sub)
          ? session.account.sub
          : null,
      )
    },
    [sessions, setCurrent],
  )

  const value = useMemo<SessionValue>(
    () => ({
      api,

      sessions,
      session,
      setSession,

      doSignIn,
      doSignOut,
      doInitiatePasswordReset,
      doConfirmResetPassword,
      doValidateNewHandle,
      doSignUp,
      doConsent,
      doReject,
    }),
    [
      api,
      sessions,
      session,
      setSession,
      doSignIn,
      doSignOut,
      doInitiatePasswordReset,
      doConfirmResetPassword,
      doValidateNewHandle,
      doSignUp,
      doConsent,
      doReject,
    ],
  )

  return <SessionContext value={value}>{children}</SessionContext>
}

export function useSessionContext() {
  const value = useContext(SessionContext)
  if (value) return value
  throw new Error('useSessionContext must be used within a SessionProvider')
}

export function useSession() {
  const { session } = useSessionContext()
  if (session) return session
  throw new Error(
    'useSessionContext must be used within an authenticated context',
  )
}

export function useApi() {
  const { api } = useSessionContext()
  return api
}

/**
 * Any function wrapped with this helper will automatically show the error
 * boundary when an `UnknownRequestUriError` is thrown. This typically happens
 * in development, or if the user left its browser session open for a (very)
 * long time.
 *
 * @note Requires an error boundary to be present in the component tree.
 */
function useSafeCallback<F extends (...a: any) => any>(fn: F, deps: unknown[]) {
  const { showBoundary } = useErrorBoundary<UnknownRequestUriError>()

  return useCallback(
    async (...args: Parameters<F>): Promise<Awaited<ReturnType<F>>> => {
      try {
        return await fn(...args)
      } catch (error) {
        if (error instanceof UnknownRequestUriError) showBoundary(error)
        throw error
      }
    },
    deps.concat(showBoundary),
  )
}
