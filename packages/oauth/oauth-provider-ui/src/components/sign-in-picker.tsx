import { Trans, useLingui } from '@lingui/react/macro'
import { ReactNode } from 'react'
import type { Session } from '@atproto/oauth-provider-api'
import { Override } from '#/lib/util.ts'
import { Button } from './forms/button.tsx'
import { FormCard, FormCardProps } from './forms/form-card.tsx'
import { InputContainer } from './forms/input-container.tsx'
import { AccountCard } from './utils/account-card.tsx'
import { accountHandle } from './utils/account-handle.tsx'
import { AtSymbolIcon, ChevronRightIcon } from './utils/icons.tsx'

export type SignInPickerProps = Override<
  Omit<FormCardProps, 'cancel' | 'actions' | 'append'>,
  {
    sessions: readonly Session[]

    onSession: (session: Session) => void
    onOther?: () => void
    onBack?: () => void
    onSignUp?: () => void

    backLabel?: ReactNode
  }
>

export function SignInPicker({
  sessions,

  onSession,
  onOther = undefined,
  onBack,
  onSignUp,

  backLabel,

  // FormCard
  children,
  ...props
}: SignInPickerProps) {
  const { t } = useLingui()
  return (
    <FormCard
      {...props}
      append={children}
      actions={
        onSignUp && (
          <Button onClick={onSignUp} color="primary" transparent>
            <Trans>Sign up</Trans>
          </Button>
        )
      }
      cancel={
        onBack && (
          <Button onClick={onBack}>{backLabel || <Trans>Back</Trans>}</Button>
        )
      }
    >
      <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
        <Trans>Sign in as...</Trans>
      </p>

      {sessions.map((session) => (
        <AccountCard
          key={session.account.sub}
          account={session.account}
          append={<ChevronRightIcon aria-hidden className="h-4" />}
          onAction={() => onSession(session)}
          aria-label={t`Sign in as ${session.account.name ?? accountHandle(session.account) ?? session.account.sub}`}
        />
      ))}

      {onOther && (
        <InputContainer
          key="other"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') onOther()
          }}
          onClick={onOther}
          aria-label={t`Login to account that is not listed`}
          role="button"
          append={<ChevronRightIcon aria-hidden className="h-4" />}
          icon={<AtSymbolIcon aria-hidden className="h-4 w-6" />}
        >
          <span className="truncate text-slate-700 dark:text-slate-400">
            <Trans>Another account</Trans>
          </span>
        </InputContainer>
      )}
    </FormCard>
  )
}
