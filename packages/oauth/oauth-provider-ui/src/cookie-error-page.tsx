import './style.css'

import type { HydrationData } from '#/hydration-data.d.ts'
import { Trans } from '@lingui/react/macro'
import { StrictMode, useMemo } from 'react'
import { createRoot } from 'react-dom/client'
import { Button } from '#/components/forms/button.tsx'
import { FormCard } from '#/components/forms/form-card.tsx'
import { LayoutWelcome } from '#/components/layouts/layout-welcome.tsx'
import { Admonition } from '#/components/utils/admonition.tsx'
import { CustomizationProvider } from '#/contexts/customization.tsx'
import { LocaleProvider } from '#/locales/locale-provider.tsx'

const {
  //
  __continueUrl: continueUrl,
  __customizationData: customizationData,
} = window as typeof window & HydrationData['cookie-error-page']

const container = document.getElementById('root')!

createRoot(container).render(
  <StrictMode>
    <CustomizationProvider value={customizationData}>
      <LocaleProvider>
        <CookieErrorView />
      </LocaleProvider>
    </CustomizationProvider>
  </StrictMode>,
)

function CookieErrorView() {
  const url = useMemo(() => new URL(continueUrl), [continueUrl])

  return (
    <LayoutWelcome title={<Trans>Cookie Error</Trans>}>
      <FormCard
        action={url.origin}
        method="GET"
        actions={
          <Button type="submit" color="primary">
            <Trans>Continue</Trans>
          </Button>
        }
      >
        {Array.from(url.searchParams).map(([key, value]) => (
          <input key={key} type="hidden" name={key} value={value} />
        ))}
        <Admonition>
          <Trans>
            It seems that your browser is not accepting cookies. Press
            "Continue" to try again. If the error persists, please ensure that
            your privacy settings allow cookies for the "{url.hostname}"
            website.
          </Trans>
        </Admonition>
      </FormCard>
    </LayoutWelcome>
  )
}
