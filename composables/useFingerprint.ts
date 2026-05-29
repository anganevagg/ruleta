export function useFingerprint(): string {
  const nuxtApp = useNuxtApp()
  return nuxtApp.$fingerprint as string
}
