import { Trans, useLingui } from '@lingui/react/macro'
import { Link } from '@tanstack/react-router'
import { ReactNode } from 'react'
import { useCustomizationData } from '#/contexts/customization.tsx'
import { LocaleSelector } from '#/locales/locale-selector.tsx'
import { AccountSelector } from '../utils/account-selector.tsx'
import { ExternalLinkTitle } from '../utils/external-link-title.tsx'

export type LayoutAppProps = {
  children?: ReactNode
}

export function LayoutApp({ children }: LayoutAppProps) {
  const { t } = useLingui()
  const { logo, name, links } = useCustomizationData()

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 flex items-center justify-between gap-4 p-4">
        {logo && (
          <Link
            to="/account"
            aria-label={t`Home`}
            className="flex text-xl font-light text-slate-900 dark:text-white"
          >
            <img
              src={logo}
              alt={name || t`Logo`}
              className="mr-4 h-6 object-contain object-left"
            />
            <Trans>
              <b>{name}</b> Account
            </Trans>
          </Link>
        )}

        <AccountSelector transparent shape="circle" size="lg" />
      </header>

      <div className="flex flex-1 flex-col overflow-hidden">{children}</div>

      <footer className="flex flex-wrap gap-4 p-2 text-sm sm:items-center sm:justify-center sm:px-6">
        {links?.map((link) => (
          <a
            href={link.href}
            className="text-text-light mr-4 hover:underline focus:underline focus:outline-none"
            key={link.href}
            role="link"
            target="_blank"
            rel="noopener noreferrer"
          >
            <ExternalLinkTitle link={link} />
          </a>
        ))}
        <LocaleSelector />
      </footer>
    </div>
  )
}
