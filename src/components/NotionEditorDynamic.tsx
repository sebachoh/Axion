'use client';

import dynamic from 'next/dynamic';

const NotionEditor = dynamic(() => import('./NotionEditor'), {
  ssr: false,
  loading: () => <div className="glass-panel p-4 animate-pulse text-sm text-center opacity-70">Cargando editor inteligente...</div>
});

export default NotionEditor;
