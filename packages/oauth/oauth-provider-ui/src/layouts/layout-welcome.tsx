import { useLingui } from '@lingui/react/macro'
import { clsx } from 'clsx'
import { JSX, ReactNode } from 'react'
import { useCustomizationData } from '#/contexts/customization.tsx'
import { PageFooter } from '../components/utils/page-footer.tsx'
import { Override } from '../lib/util.ts'

export type LayoutWelcomeProps = Override<
  JSX.IntrinsicElements['div'],
  {
    title?: ReactNode
  }
>

export function LayoutWelcome({
  title,

  // div
  className,
  children,
  ...props
}: LayoutWelcomeProps) {
  const { logo, name, links } = useCustomizationData()

  const htmlTitle = typeof title === 'string' ? title : name

  const { t } = useLingui()

  return (
    <div
      {...props}
      className={clsx(
        'min-h-screen w-full',
        'flex flex-col items-center justify-center',
        className,
      )}
    >
      {htmlTitle && <title>{htmlTitle}</title>}

      <main
        key="main"
        className="flex w-full grow flex-col items-center justify-center overflow-hidden p-6"
      >
        {logo && (
          <img
            key="logo"
            src={logo}
            alt={name || t`Logo`}
            aria-hidden
            className="mb-4 h-16 w-16 md:mb-8 md:h-24 md:w-24"
          />
        )}

        {title && (
          <h1
            key="title"
            className="text-primary mx-4 mb-4 text-center text-2xl font-bold md:mb-8 md:text-4xl"
          >
            {title}
          </h1>
        )}

        {children}
      </main>

      <PageFooter links={links} />
    </div>
  )
}
