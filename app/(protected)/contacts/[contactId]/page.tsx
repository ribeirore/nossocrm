'use client';

import { use } from 'react';
import { ContactDetailPage } from '@/features/contacts/ContactDetailPage';

export default function ContactDetailRoute({ params }: { params: Promise<{ contactId: string }> }) {
  const { contactId } = use(params);
  return <ContactDetailPage contactId={contactId} />;
}
