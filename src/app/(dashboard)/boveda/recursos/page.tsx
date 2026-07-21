import NotionEditor from '@/components/NotionEditorDynamic';
import VaultUI from '@/components/VaultUI';
import { getVaultResources } from './actions';
import { getPageContent } from '@/core/usecases/pageUsecases';
import { getDictionary } from '@/i18n/server';

export default async function Page() {
  const resources = await getVaultResources();
  const initialContent = await getPageContent('/boveda/recursos');
  const { t } = await getDictionary();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
      <header>
        <h1 className="page-title" style={{ fontSize: '2.5rem' }}>{t('boveda.vaultPageTitle')}</h1>
        <p className="page-subtitle">{t('boveda.vaultPageSubtitle')}</p>
      </header>

      {/* Interactive Media Vault */}
      <VaultUI initialResources={resources as any} />

      <div style={{ height: '2px', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.05), transparent)', margin: '2rem 0' }} />

      {/* Notion-Like Free Text Area for unstructured notes */}
      <div>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: '0.5rem', opacity: 0.5 }}>{t('boveda.unstructuredNotes')}</h3>
        <NotionEditor initialContent={initialContent} route="/boveda/recursos" />
      </div>
    </div>
  );
}
