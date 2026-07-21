'use client';

import React, { useState } from 'react';
import { useLanguage, Locale } from '@/i18n/LanguageContext';
import { Globe } from 'lucide-react';

export default function LanguagePicker() {
  const { locale, setLocale } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  const languages: { code: Locale; label: string; flag: string }[] = [
    { code: 'es', label: 'Español', flag: '🇪🇸' },
    { code: 'en', label: 'English', flag: '🇬🇧' },
    { code: 'fr', label: 'Français', flag: '🇫🇷' },
  ];

  const currentLang = languages.find(l => l.code === locale) || languages[0];

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          background: 'var(--glass-bg, rgba(255, 255, 255, 0.03))',
          border: '1px solid var(--glass-border, rgba(255, 255, 255, 0.08))',
          borderRadius: '8px',
          padding: '6px 12px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          cursor: 'pointer',
          color: 'var(--color-text, #fff)',
          fontSize: '0.8rem',
          fontWeight: 500,
          transition: 'all 0.2s ease',
          boxShadow: 'var(--glass-shadow)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'var(--glass-bg-hover, rgba(255, 255, 255, 0.08))';
          e.currentTarget.style.borderColor = 'var(--glass-border-hover, rgba(255, 255, 255, 0.15))';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'var(--glass-bg, rgba(255, 255, 255, 0.03))';
          e.currentTarget.style.borderColor = 'var(--glass-border, rgba(255, 255, 255, 0.08))';
        }}
      >
        <Globe size={14} />
        <span>{currentLang.flag} {currentLang.code.toUpperCase()}</span>
      </button>

      {isOpen && (
        <>
          <div 
            style={{ position: 'fixed', inset: 0, zIndex: 90 }} 
            onClick={() => setIsOpen(false)} 
          />
          <div
            style={{
              position: 'absolute',
              bottom: '100%',
              left: 0,
              marginBottom: '8px',
              background: 'rgba(20, 20, 20, 0.95)',
              backdropFilter: 'blur(10px)',
              border: '1px solid var(--glass-border, rgba(255, 255, 255, 0.1))',
              borderRadius: '8px',
              padding: '4px',
              display: 'flex',
              flexDirection: 'column',
              gap: '2px',
              zIndex: 100,
              minWidth: '120px',
              boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
              animation: 'fade-in 0.2s ease-out'
            }}
          >
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => {
                  setLocale(lang.code);
                  document.cookie = `axion-locale=${lang.code}; path=/; max-age=31536000`;
                  setIsOpen(false);
                  window.location.reload(); // Recargar para actualizar los Server Components
                }}
                style={{
                  background: locale === lang.code ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '8px 12px',
                  textAlign: 'left',
                  color: 'var(--color-text, #fff)',
                  cursor: 'pointer',
                  fontSize: '0.8rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'background 0.1s ease'
                }}
                onMouseEnter={(e) => {
                  if (locale !== lang.code) e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                }}
                onMouseLeave={(e) => {
                  if (locale !== lang.code) e.currentTarget.style.background = 'transparent';
                }}
              >
                <span>{lang.flag}</span>
                <span>{lang.label}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
