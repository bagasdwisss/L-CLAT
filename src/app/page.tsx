import React from 'react';
import { CatalogDiscovery } from '@/components/catalog/CatalogDiscovery';

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const resolved = await searchParams;
  const tab =
    resolved.tab === 'ai' || resolved.tab === 'ritual' ? resolved.tab : 'all';

  return <CatalogDiscovery initialTab={tab} />;
}
