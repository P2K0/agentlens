'use client'

import { useLocalStorageState } from 'ahooks'
import { Language, LocaleContent } from '../types'
import { locales } from '../locales'
import { STORAGE_KEY_LANG, DEFAULT_LANGUAGE } from '../constants'

export function useI18n() {
	const [lang, setLang] = useLocalStorageState<Language>(STORAGE_KEY_LANG, {
		defaultValue: DEFAULT_LANGUAGE,
	})

	const currentLang = lang || DEFAULT_LANGUAGE
	const t: LocaleContent = locales[currentLang]

	const switchLang = (newLang: Language) => {
		setLang(newLang)
	}

	return {
		lang: currentLang,
		t,
		switchLang,
		Language,
	}
}
