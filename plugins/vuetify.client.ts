import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'

export default defineNuxtPlugin((nuxtApp) => {
  const vuetify = createVuetify({
    components,
    directives,
    theme: {
      defaultTheme: 'dark',
      themes: {
        dark: {
          dark: true,
          colors: {
            background: '#0f172a',
            surface: '#1e293b',
            primary: '#6366f1',
            secondary: '#8b5cf6',
            accent: '#06b6d4',
            error: '#ef4444',
            info: '#3b82f6',
            success: '#22c55e',
            warning: '#f59e0b',
          }
        }
      }
    },
  })
  nuxtApp.vueApp.use(vuetify)
})
