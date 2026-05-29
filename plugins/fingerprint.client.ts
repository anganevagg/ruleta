import FingerprintJS from '@fingerprintjs/fingerprintjs'

export default defineNuxtPlugin(async () => {
  if (process.server) return

  let visitorId = localStorage.getItem('device_fingerprint')
  if (!visitorId) {
    const fp = await FingerprintJS.load()
    const result = await fp.get()
    visitorId = result.visitorId
    localStorage.setItem('device_fingerprint', visitorId)
  }

  return {
    provide: {
      fingerprint: visitorId
    }
  }
})
