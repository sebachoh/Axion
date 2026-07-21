'use client';
import { useLanguage } from '@/i18n/LanguageContext';

export default function TranslatedText({ tKey, fallback }: { tKey: string, fallback?: string }) {
  const { t } = useLanguage();
  return <>{t(tKey, fallback)}</>;
}
