import { createClient } from '@neon/neon-js/supabase'

const authUrl = import.meta.env.VITE_NEON_AUTH_URL as string | undefined
const dataApiUrl = import.meta.env.VITE_NEON_DATA_API_URL as string | undefined

export const neonConfigured = Boolean(authUrl && dataApiUrl)
export const neon = neonConfigured ? createClient<any>({
  auth: { url: authUrl! },
  dataApi: { url: dataApiUrl! },
}) : null
