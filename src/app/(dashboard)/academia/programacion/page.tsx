import NotionEditor from '@/components/NotionEditorDynamic';
import { getPageContent } from '@/core/usecases/pageUsecases';
import { getDictionary } from '@/i18n/server';

export default async function Page() {
  const { t } = await getDictionary();
  const initialContent = await getPageContent('/academia/programacion');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <header>
        <h1 className="page-title" style={{ fontSize: '2.5rem' }}>{t('academia.programacion.title')}</h1>
        <p className="page-subtitle">{t('academia.programacion.subtitle')}</p>
      </header>

      {/* Placeholder for future specialized widgets */}
      <div className="glass-panel" style={{ padding: '1rem', background: 'var(--glass-bg-hover)', color: 'var(--color-text-muted)', fontSize: '0.9rem', textAlign: 'center', borderRadius: 'var(--radius-sm)' }}>
        ✨ Los Widgets Interactivos de Programación pueden insertarse aquí arriba.
      </div>

      {/* Notion-Like Free Text Area */}
      <div>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>{t('academia.programacion.freePage')}</h3>
        <NotionEditor initialContent={initialContent} route="/academia/programacion" />
      </div>
    </div>
  );
}
