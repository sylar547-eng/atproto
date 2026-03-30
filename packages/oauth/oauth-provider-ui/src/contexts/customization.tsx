import { ReactNode, createContext, useContext } from 'react'
import { CustomizationData } from '@atproto/oauth-provider-api'

const CustomizationContext = createContext<CustomizationData>({})

export function CustomizationProvider({
  children,
  value,
}: {
  children: ReactNode
  value: CustomizationData
}) {
  return (
    <CustomizationContext.Provider value={value}>
      {children}
    </CustomizationContext.Provider>
  )
}

export function useCustomizationData() {
  return useContext(CustomizationContext)
}
