import { AnyRoute, createRoute } from '@tanstack/react-router'
import { FunctionComponent } from 'react'
import { IconProps } from '#/components/utils/icons.tsx'

export type LayoutPage = {
  name: FunctionComponent
  icon?: FunctionComponent<IconProps>
  position?: number
  description?: FunctionComponent
  component: FunctionComponent
}
export type LayoutPages<T extends `/${string}` = `/${string}`> = Record<
  T,
  LayoutPage
>
export type LayoutProps<T extends `/${string}` = `/${string}`> = {
  path: string
  pages: LayoutPages<T>
}

export function createLayoutRoute<
  const TRootPath extends `/${string}`,
  const TSubPath extends `/${string}`,
>(
  layout: {
    path: TRootPath
    getParentRoute: () => AnyRoute
    component: FunctionComponent<LayoutProps>
  },
  pages: LayoutPages<TSubPath>,
) {
  const mainRoute = createRoute({
    path: layout.path,
    component: (props) => (
      <layout.component path={layout.path} pages={pages} {...props} />
    ),
    getParentRoute: layout.getParentRoute,
  })

  const childRoutes = (
    Object.entries(pages) as [TSubPath, { component: FunctionComponent }][]
  ).map(([subPath, { component }]) => {
    return createRoute({
      path: subPath,
      component,
      getParentRoute: () => mainRoute,
    })
  })

  return [mainRoute, ...childRoutes] as const
}
