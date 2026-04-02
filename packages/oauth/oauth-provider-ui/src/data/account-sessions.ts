import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  AccountSessionsInput,
  ActiveAccountSession,
  RevokeAccountSessionInput,
} from '@atproto/oauth-provider-api'
import { useApi } from '#/contexts/session'

export const accountSessionsQueryKey = ({ sub }: AccountSessionsInput) =>
  ['account-sessions', sub] as const

export function useAccountSessionsQuery(input: AccountSessionsInput) {
  const api = useApi()

  return useQuery<ActiveAccountSession[]>({
    refetchOnWindowFocus: 'always',
    staleTime: 15e3, // 15s
    queryKey: accountSessionsQueryKey(input),
    queryFn: async (options) => {
      return api.fetch('GET', '/account-sessions', input, options)
    },
  })
}

export function useRevokeAccountSessionMutation() {
  const api = useApi()
  const qc = useQueryClient()

  return useMutation({
    async mutationFn(input: RevokeAccountSessionInput) {
      return api.fetch('POST', '/revoke-account-session', input)
    },
    onSuccess(_, input) {
      qc.invalidateQueries({ queryKey: accountSessionsQueryKey(input) })
    },
  })
}
