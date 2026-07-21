import NotionEditor from '@/components/NotionEditorDynamic';
import VisionBoardUI from '@/components/VisionBoardUI';
import { getVisionBoards } from './actions';
import { getPageContent } from '@/core/usecases/pageUsecases';
import { getDictionary } from '@/i18n/server';

export default async function Page() {
  const visions = await getVisionBoards();
  const initialContent = await getPageContent('/boveda/vision');
  const { t } = await getDictionary();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
      <header>
        <h1 className="page-title" style={{ fontSize: '2.5rem' }}>{t('boveda.visionPageTitle')}</h1>
        <p className="page-subtitle">{t('boveda.visionPageSubtitle')}</p>
      </header>

      {/* Structured Vision Board */}
      <VisionBoardUI initialVisions={visions as any} />

      <div style={{ height: '2px', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.05), transparent)', margin: '2rem 0' }} />

      {/* Notion-Like Free Text Area for details */}
      <div>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: '0.5rem', opacity: 0.5 }}>{t('boveda.notesAndManifestos')}</h3>
        <NotionEditor initialContent={initialContent} route="/boveda/vision" />
      </div>
    </div>
  );
}
