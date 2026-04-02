import { useLingui } from '@lingui/react/macro'
import { Link, Outlet, useRouter, useRouterState } from '@tanstack/react-router'
import { useEffect, useMemo } from 'react'
import { LayoutApp } from '#/components/layouts/layout-app'
import { ArrowLeftIcon } from '#/components/utils/icons.tsx'
import { useSession } from '#/contexts/session'
import { LayoutProps } from '#/lib/layout-route'

export function Layout({ path, pages }: LayoutProps) {
  const { t } = useLingui()
  const { account } = useSession()
  const router = useRouter()
  const { location } = useRouterState()

  const pageEntries = useMemo(() => {
    return Object.entries(pages).sort(([, a], [, b]) => {
      if (a.position != null && b.position != null) {
        return a.position - b.position
      }
      return 0
    })
  }, [pages])

  const currentPage = useMemo(() => {
    const currentSubPath = Object.keys(pages).find(
      (p) => `${path}${p}` === location.pathname,
    )
    if (!currentSubPath) return null
    return pages[currentSubPath]!
  }, [location.pathname, pages, path])

  // Redirect to the main account page when the account changes
  useEffect(() => {
    router.navigate({ to: path })
  }, [account.sub])

  const isHome = location.pathname === path

  return (
    <LayoutApp>
      <div className="max-w-screen mx-auto flex w-full flex-1 flex-row">
        <aside
          className={`shrink-0 ${isHome ? 'w-full sm:w-auto' : 'hidden sm:block'}`}
          role="navigation"
          aria-label={t`Account navigation`}
        >
          <nav className="top-0 flex flex-col gap-2 p-6">
            {pageEntries.map(([subPath, page]) => (
              <Link
                to={`${path}${subPath}`}
                key={subPath}
                className="flex h-12 items-center justify-start whitespace-nowrap rounded-full px-4 font-medium text-slate-600 transition-colors hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 sm:whitespace-normal dark:text-slate-400 dark:hover:bg-slate-800 [&.active]:bg-slate-100 [&.active]:text-slate-900 dark:[&.active]:bg-slate-800 dark:[&.active]:text-slate-100"
                activeOptions={{ exact: true }}
                activeProps={{
                  className: 'active',
                  'aria-current': 'page' as const,
                }}
              >
                {page.icon && (
                  <span
                    aria-hidden="true"
                    className="bg-primary text-primary-contrast -ml-2 mr-2 inline-flex size-8 grow-0 items-center justify-center rounded-full"
                  >
                    <page.icon className="size-4" />
                  </span>
                )}
                <span className="flex flex-1 flex-col items-start justify-center">
                  <page.name />
                  {page.description && (
                    <span className="text-xs sm:hidden">
                      <page.description />
                    </span>
                  )}
                </span>
              </Link>
            ))}
          </nav>
        </aside>

        <main
          className={`mx-auto max-w-4xl flex-1 overflow-hidden p-4 sm:px-8 ${isHome ? 'hidden sm:block' : ''}`}
          role="main"
        >
          <header className="mb-2 flex items-center gap-2">
            {!isHome && (
              <Link
                to={path}
                key="back"
                className="rounded-full p-2 hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 sm:hidden dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <ArrowLeftIcon className="size-6" />
              </Link>
            )}
            {currentPage?.name && (
              <h2 className="text-2xl font-light text-slate-900 dark:text-white">
                <b>
                  <currentPage.name />
                </b>
              </h2>
            )}
          </header>

          <Outlet />
        </main>
      </div>
    </LayoutApp>
  )
}
