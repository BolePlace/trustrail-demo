export type Lang = 'en' | 'zh';
export const tx = (language: Lang, zh: string, en: string) => language === 'en' ? en : zh;
