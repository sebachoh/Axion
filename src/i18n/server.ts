import { cookies } from 'next/headers';
import { es, en, fr } from './dictionaries';

const dictionaries = { es, en, fr };
export type Locale = keyof typeof dictionaries;

export async function getDictionary() {
  const cookieStore = await cookies();
  const localeVal = cookieStore.get('axion-locale')?.value as Locale;
  const locale: Locale = localeVal && dictionaries[localeVal] ? localeVal : 'es';
  
  const t = (keyPath: string, fallback?: string): string => {
    const defaultVal = fallback || keyPath.split('.').pop() || keyPath;
    const keys = keyPath.split('.');
    let value: any = dictionaries[locale];
    
    for (const k of keys) {
      if (value && value[k]) {
        value = value[k];
      } else {
        return defaultVal;
      }
    }
    return value as string;
  };

  return { t, locale };
}
