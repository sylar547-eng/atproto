import './style.css'

import type { HydrationData } from '#/hydration-data.d.ts'
import { Trans } from '@lingui/react/macro'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ErrorBoundary } from 'react-error-boundary'
import { LayoutWelcome } from '#/components/layouts/layout-welcome.tsx'
import { ErrorCard } from '#/components/utils/error-card.tsx'
import {
  GlobeIcon,
  HomeIcon,
  KeyIcon,
  MacintoshIcon,
  ShieldIcon,
} from '#/components/utils/icons.tsx'
import { CustomizationProvider } from '#/contexts/customization.tsx'
import { NotificationsProvider } from '#/contexts/notifications.tsx'
import { SessionProvider } from '#/contexts/session'
import { createLayoutRoute } from '#/lib/layout-route.tsx'
import { LocaleProvider } from '#/locales/locale-provider.tsx'
import { Page as AccountDevicesPage } from '#/routes/account/devices/page.tsx'
import { Layout as AccountLayout } from '#/routes/account/layout.tsx'
import { Page as AccountOAuthPage } from '#/routes/account/oauth/page.tsx'
import { Page as AccountIndexPage } from '#/routes/account/page.tsx'
import { RootRoute } from '#/routes/account.tsx'
import { Palette } from './components/utils/palette'

const {
  __customizationData: customizationData,
  __deviceSessions: deviceSessions,
} = window as typeof window & HydrationData['account-page']

const qc = new QueryClient()

const childRoutes = createLayoutRoute(
  {
    path: '/account',
    component: AccountLayout,
    getParentRoute: () => RootRoute,
  },
  {
    '/': {
      icon: HomeIcon,
      position: 0,
      name: () => <Trans>Home</Trans>,
      component: AccountIndexPage,
    },
    '/oauth': {
      icon: GlobeIcon,
      position: 10,
      name: () => <Trans>Applications</Trans>,
      description: () => (
        <Trans>Manage applications that have access to your account</Trans>
      ),
      component: AccountOAuthPage,
    },
    '/devices': {
      icon: MacintoshIcon,
      position: 20,
      name: () => <Trans>Devices</Trans>,
      description: () => <Trans>Manage your active sessions</Trans>,
      component: AccountDevicesPage,
    },
    '/password': {
      icon: KeyIcon,
      position: 30,
      name: () => <Trans>Password</Trans>,
      description: () => <Trans>Change your account password</Trans>,
      component: Palette,
    },
    '/branding': {
      icon: ShieldIcon,
      position: 40,
      name: () => <Trans>Branding</Trans>,
      component: Palette,
    },
  },
)

const router = createRouter({
  routeTree: RootRoute.addChildren(childRoutes),
  pathParamsAllowedCharacters: [':'],
})

// Register the router instance for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

const container = document.getElementById('root')!

createRoot(container).render(
  <StrictMode>
    <CustomizationProvider value={customizationData}>
      <LocaleProvider userLocales={window.navigator.languages}>
        <ErrorBoundary
          fallbackRender={({ error }) => (
            <LayoutWelcome title={<Trans>Error</Trans>}>
              <ErrorCard error={error} />
            </LayoutWelcome>
          )}
        >
          <SessionProvider initialSessions={deviceSessions}>
            <QueryClientProvider client={qc}>
              <NotificationsProvider>
                <RouterProvider router={router} />
              </NotificationsProvider>
            </QueryClientProvider>
          </SessionProvider>
        </ErrorBoundary>
      </LocaleProvider>
    </CustomizationProvider>
  </StrictMode>,
)
