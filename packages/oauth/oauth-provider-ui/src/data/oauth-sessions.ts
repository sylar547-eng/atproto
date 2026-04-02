import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ActiveOAuthSession,
  OAuthSessionsInput,
  RevokeOAuthSessionInput,
} from '@atproto/oauth-provider-api'
import { useApi } from '#/contexts/session.tsx'

export const oauthSessionsQueryKey = ({ sub }: OAuthSessionsInput) =>
  ['oauth-sessions', sub] as const

export function useOAuthSessionsQuery(input: OAuthSessionsInput) {
  const api = useApi()
  return useQuery<ActiveOAuthSession[]>({
    refetchOnWindowFocus: 'always',
    staleTime: 15e3, // 15s
    queryKey: oauthSessionsQueryKey(input),
    queryFn: async (options) => {
      return await api.fetch('GET', '/oauth-sessions', input, options)
    },
  })
}

export function useRevokeOAuthSessionMutation() {
  const api = useApi()
  const qc = useQueryClient()

  return useMutation({
    async mutationFn(input: RevokeOAuthSessionInput) {
      await api.fetch('POST', '/revoke-oauth-session', input)
    },
    onError(error, input) {
      qc.invalidateQueries({ queryKey: oauthSessionsQueryKey(input) })
    },
    onSuccess(_, input) {
      qc.invalidateQueries({ queryKey: oauthSessionsQueryKey(input) })
    },
  })
}
