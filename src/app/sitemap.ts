import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: 'https://axion.com',
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    // Añade aquí más rutas estáticas principales si el dashboard fuera público.
    // Como es un sistema de gestión personal, la mayoría de rutas estarán protegidas,
    // por lo que el sitemap solo indexa el portal de entrada (landing/login).
  ];
}
