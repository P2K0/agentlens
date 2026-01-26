import { useMemo } from 'react'
import en from '@/frontend/locales/en.json'
import zh from '@/frontend/locales/zh.json'
import { Language } from '@/shared/constants'

import type { I18nType } from '@/frontend/types/i18n'

const locales: Record<Language, I18nType> = {
	[Language.EN]: en as unknown as I18nType,
	[Language.ZH]: zh as unknown as I18nType,
}

export const useI18n = (language: Language): I18nType => {
	const t = useMemo(() => {
		return locales[language] || locales[Language.EN]
	}, [language])

	return t
}
