import './style.css'

import type { HydrationData } from '#/hydration-data.d.ts'
import { Trans } from '@lingui/react/macro'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ErrorBoundary } from 'react-error-boundary'
import { ErrorCard } from '#/components/utils/error-card.tsx'
import { CustomizationProvider } from '#/contexts/customization.tsx'
import { LayoutWelcome } from '#/layouts/layout-welcome'
import { LocaleProvider } from '#/locales/locale-provider.tsx'
import { AuthorizeView } from '#/routes/oauth/authorize/authorize-view.tsx'
import { SessionsProvider } from './contexts/sessions'

const {
  __authorizeData: authorizeData,
  __customizationData: customizationData,
  __sessions: initialSessions,
} = window as typeof window & HydrationData['authorization-page']

// When the user is logging in, make sure the page URL contains the
// "request_uri" in case the user refreshes the page.
// @TODO Actually do this on the backend through a redirect.
const url = new URL(window.location.href)
if (
  url.pathname === '/oauth/authorize' &&
  !url.searchParams.has('request_uri')
) {
  url.search = ''
  url.searchParams.set('client_id', authorizeData.clientId)
  url.searchParams.set('request_uri', authorizeData.requestUri)
  window.history.replaceState(history.state, '', url.pathname + url.search)
}

const container = document.getElementById('root')!

createRoot(container).render(
  <StrictMode>
    <CustomizationProvider value={customizationData}>
      <SessionsProvider initialSessions={initialSessions}>
        <LocaleProvider userLocales={authorizeData.uiLocales?.split(' ')}>
          <ErrorBoundary
            fallbackRender={({ error }) => (
              <LayoutWelcome title={<Trans>Error</Trans>}>
                <ErrorCard error={error} />
              </LayoutWelcome>
            )}
          >
            <AuthorizeView authorizeData={authorizeData} />
          </ErrorBoundary>
        </LocaleProvider>
      </SessionsProvider>
    </CustomizationProvider>
  </StrictMode>,
)
