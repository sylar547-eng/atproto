import './style.css'

import type { HydrationData } from '#/hydration-data.d.ts'
import { Trans } from '@lingui/react/macro'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { LayoutWelcome } from '#/components/layouts/layout-welcome'
import { ErrorCard } from '#/components/utils/error-card.tsx'
import { CustomizationProvider } from '#/contexts/customization'
import { LocaleProvider } from '#/locales/locale-provider.tsx'

const {
  //
  __errorData: errorData,
  __customizationData: customizationData,
} = window as typeof window & HydrationData['error-page']

const container = document.getElementById('root')!

createRoot(container).render(
  <StrictMode>
    <CustomizationProvider value={customizationData}>
      <LocaleProvider>
        <LayoutWelcome title={<Trans>Error</Trans>}>
          <ErrorCard error={errorData} />
        </LayoutWelcome>
      </LocaleProvider>
    </CustomizationProvider>
  </StrictMode>,
)
