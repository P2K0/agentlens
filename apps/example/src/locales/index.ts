import en from './en.json'
import zh from './zh.json'
import { LocaleContent } from '../types'

export const locales: Record<string, LocaleContent> = {
	en: en as LocaleContent,
	zh: zh as LocaleContent,
}
