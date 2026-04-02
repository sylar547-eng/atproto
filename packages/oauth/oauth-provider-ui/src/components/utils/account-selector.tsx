import { Trans, useLingui } from '@lingui/react/macro'
import * as Popover from '@radix-ui/react-popover'
import { ReactNode } from 'react'
import { useSession, useSessionContext } from '#/contexts/session.tsx'
import { Button, ButtonProps } from '../forms/button.tsx'
import { InputContainer } from '../forms/input-container.tsx'
import { AccountCard } from '../utils/account-card.tsx'
import { AccountImage } from './account-image.tsx'
import { AccountOverview } from './account-overview.tsx'
import { ArrowBoxLeftIcon, PlusIcon, TimesIcon } from './icons.tsx'

export function AccountSelector(props: ButtonProps): ReactNode {
  const { t } = useLingui()
  const session = useSession()
  const { sessions, setSession, doSignOut } = useSessionContext()

  const otherSessions = sessions.filter(
    ({ account }) => account.sub !== session.account.sub,
  )

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button aria-label={t`Account selector`} {...props}>
          <AccountImage account={session.account} size={props.size} />
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="top"
          align="end"
          className="w-full"
          sideOffset={5}
          style={{ width: 320 }}
        >
          <div className="relative flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-800">
            <AccountOverview
              account={session.account}
              aria-label={t`Account overview`}
            />
            <Button
              onClick={() => doSignOut(session.account)}
              color="secondary"
              className="mb-4"
            >
              <Trans>Sign out</Trans>
            </Button>

            {otherSessions.map(({ account }) => (
              <AccountCard
                key={account.sub}
                account={account}
                onAction={() => setSession({ account })}
                transparent
                append={
                  <Button
                    shape="circle"
                    color="secondary"
                    size="sm"
                    aria-label={t`Sign out of ${account.preferred_username || account.email || account.name || account.sub} on this device`}
                    onClick={(event) => {
                      event.stopPropagation()
                      event.preventDefault()
                      doSignOut(account)
                    }}
                  >
                    <ArrowBoxLeftIcon className="size-4" aria-hidden />
                  </Button>
                }
              />
            ))}

            <InputContainer
              key="other"
              icon={
                <span
                  aria-hidden="true"
                  className="bg-primary text-primary-contrast flex size-6 items-center justify-center rounded-full"
                >
                  <PlusIcon className="size-6" />
                </span>
              }
              onAction={() => setSession(null)}
              transparent
            >
              <Trans>Add another account</Trans>
            </InputContainer>
            <Popover.Close
              className="absolute right-2 top-2 rounded opacity-50 hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2"
              aria-label={t`Close account selector`}
            >
              <TimesIcon className="size-6" aria-hidden />
            </Popover.Close>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
