'use client';

import { use } from 'react';
import { CompanyDetailPage } from '@/features/contacts/CompanyDetailPage';

export default function CompanyDetailRoute({ params }: { params: Promise<{ companyId: string }> }) {
  const { companyId } = use(params);
  return <CompanyDetailPage companyId={companyId} />;
}
