'use client';

import type {Lang} from '../../lib/i18n';
export type SiteLanguage = Lang;

export default function LanguageToggle({ language, onChange }: { language: SiteLanguage; onChange: (language: SiteLanguage) => void }) {
  return <button type="button" aria-label={language === 'en' ? 'Switch to Chinese' : '切换到 English'} onClick={() => onChange(language === 'en' ? 'zh' : 'en')} className="flex items-center gap-1 rounded-lg border border-cyan-100/40 bg-white/5 px-4 py-3 text-sm text-white hover:bg-white/10">{language === 'en' ? '中文' : 'English'}</button>;
}
