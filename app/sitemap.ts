import { MetadataRoute } from 'next';
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXTAUTH_URL || 'http://localhost:3000';
  return ['', '/courses', '/categories', '/pricing', '/about', '/contact', '/help', '/privacy', '/terms'].map((p) => ({ url: base + p }));
}
