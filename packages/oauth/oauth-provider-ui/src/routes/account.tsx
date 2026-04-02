import { Outlet, createRootRoute } from '@tanstack/react-router'
import { ErrorCard } from '#/components/utils/error-card.tsx'
import { Authenticate } from './authenticate.tsx'

export const RootRoute = createRootRoute({
  component: () => (
    <Authenticate>
      <Outlet />
    </Authenticate>
  ),
  errorComponent: ErrorCard,
})
