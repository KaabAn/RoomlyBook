import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import fr from './fr'
import ar from './ar'

export const SUPPORTED_LANGUAGES = [
  { code: 'fr', label: 'Français', rtl: false },
  { code: 'ar', label: 'العربية',  rtl: true  },
] as const

export type SupportedLang = typeof SUPPORTED_LANGUAGES[number]['code']

i18n
  .use(initReactI18next)
  .init({
    resources: { fr, ar },
    lng: 'fr',
    fallbackLng: 'fr',
    interpolation: { escapeValue: false },
    compatibilityJSON: 'v3',
  })

export default i18n
