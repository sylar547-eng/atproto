import { Trans } from '@lingui/react/macro'
import { ReactNode } from 'react'
import { AccountOverview } from '#/components/utils/account-overview'
import { useCustomizationData } from '#/contexts/customization.tsx'
import { useSession } from '#/contexts/session.tsx'

export function Page(): ReactNode {
  const { account } = useSession()
  const { name } = useCustomizationData()

  return (
    <div className="flex min-h-full flex-col items-center justify-start gap-4 pt-12">
      <AccountOverview account={account} className="pt-12" />
      <p className="mt-4 text-center text-sm text-slate-600 dark:text-slate-400">
        <Trans>
          Your atmosphere account is hosted by <b>{name}</b>.
        </Trans>
      </p>
    </div>
  )
}
