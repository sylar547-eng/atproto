import { Trans, useLingui } from '@lingui/react/macro'
import type { ActiveOAuthSession } from '@atproto/oauth-provider-api'
import { Button } from '#/components/forms/button'
import { Admonition } from '#/components/utils/admonition.tsx'
import { DescriptionCard } from '#/components/utils/description-card'
import { TimesIcon } from '#/components/utils/icons'
import { Loader } from '#/components/utils/loader.tsx'
import { ScopeDescription } from '#/components/utils/scope-description'
import { useNotificationsContext } from '#/contexts/notifications.tsx'
import { useSession } from '#/contexts/session.tsx'
import {
  useOAuthSessionsQuery,
  useRevokeOAuthSessionMutation,
} from '#/data/oauth-sessions.ts'
import { useDateAgo } from '#/hooks/use-date-ago.ts'
import { useOAuthClientIdentifier } from '#/hooks/use-oauth-client-identifier.ts'
import { useOauthClientName } from '#/hooks/use-oauth-client-name.ts'

export function Page() {
  const { account } = useSession()
  const { sub } = account
  const { data, error, isLoading } = useOAuthSessionsQuery({ sub })

  return (
    <div>
      <p className="text-text-light mb-2">
        <Trans>
          This is a list of all the applications you have authorized to access
          your account.
        </Trans>
      </p>

      {isLoading ? (
        <Loader size="lg" fill="var(--color-contrast-300)" />
      ) : error || !data ? (
        <Admonition type="alert">
          <Trans>Failed to load connected apps</Trans>
        </Admonition>
      ) : data.length > 0 ? (
        <div className="space-y-2">
          {data.map((session) => (
            <ApplicationSessionCard
              key={session.tokenId}
              sub={sub}
              session={session}
            />
          ))}
        </div>
      ) : (
        <Admonition type="status" title={<Trans>No connected apps</Trans>}>
          <Trans>
            It appears that you haven’t used this account to sign in to any apps
            yet.
          </Trans>
        </Admonition>
      )}
    </div>
  )
}

function ApplicationSessionCard({
  session: {
    clientId,
    clientMetadata,
    tokenId,
    createdAt,
    updatedAt,
    scope = clientMetadata?.scope,
  },
  sub,
}: {
  session: ActiveOAuthSession
  sub: string
}) {
  const { t, i18n } = useLingui()
  const { notify } = useNotificationsContext()
  const { mutateAsync: revokeSessions, isPending } =
    useRevokeOAuthSessionMutation()

  const friendlyClientId = useOAuthClientIdentifier({
    clientId,
  })
  const clientName = useOauthClientName({
    clientId,
    clientMetadata,
  })

  const revoke = async () => {
    try {
      await revokeSessions({ sub, tokenId })
      notify({
        variant: 'success',
        title: t`Successfully revoked access`,
        duration: 2e3,
      })
    } catch (err) {
      console.error('Failed to revoke OAuth session', err)
      notify({
        variant: 'error',
        title: t`Failed to revoke access`,
        duration: 2e3,
      })
    }
  }

  const lastUsedAgo = useDateAgo(updatedAt)

  return (
    <DescriptionCard
      image={
        <Button
          color="error"
          shape="circle"
          size="sm"
          disabled={isPending}
          onClick={revoke}
          title={t`Revoke access`}
          aria-label={t`Revoke access for ${clientName || friendlyClientId}`}
        >
          <TimesIcon aria-hidden className="size-4" />
        </Button>
      }
      title={friendlyClientId}
      noIcon
      description={
        <>
          {' '}
          <Trans context="app list">
            Authorized on{' '}
            {i18n.date(createdAt, {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })}
          </Trans>
          {' • '}
          <Trans context="app list">Last accessed {lastUsedAgo}</Trans>
        </>
      }
    >
      {scope && <ScopeDescription scope={scope} />}
    </DescriptionCard>
  )
}
