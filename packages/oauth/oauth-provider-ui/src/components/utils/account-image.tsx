import { useLingui } from '@lingui/react/macro'
import { useEffect, useState } from 'react'
import type { Account } from '@atproto/oauth-provider-api'
import { AccountIcon } from './icons.tsx'

export type AccountIconProps = {
  account?: Account
  size?: keyof typeof sizeMap
}

const sizeMap = {
  sm: 'size-5',
  md: 'size-6',
  lg: 'size-8',
  xl: 'size-12',
  '2xl': 'size-16',
  '3xl': 'size-24',
}

export function AccountImage({ account, size = 'md' }: AccountIconProps) {
  const [errored, setErrored] = useState(false)
  const { t } = useLingui()

  const src = account?.picture

  useEffect(() => {
    setErrored(false)
  }, [src])

  return src && !errored ? (
    <img
      aria-hidden
      src={src}
      alt={t`Account avatar`}
      className={`${sizeMap[size]} rounded-full`}
      onError={() => setErrored(true)}
    />
  ) : (
    <div
      aria-hidden
      className={`bg-primary border-primary overflow-hidden rounded-full border-2 border-solid text-white ${sizeMap[size]}`}
    >
      <AccountIcon />
    </div>
  )
}
