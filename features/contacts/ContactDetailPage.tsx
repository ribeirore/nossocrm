'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, Mail, Phone, Building2, User, Calendar, DollarSign,
  ExternalLink, Activity, Briefcase, Tag, Clock,
} from 'lucide-react';
import {
  useContact,
  useCompanies,
  useUpdateContact,
} from '@/lib/query/hooks/useContactsQuery';
import { useDeals } from '@/lib/query/hooks/useDealsQuery';
import { useActivities } from '@/lib/query/hooks/useActivitiesQuery';

const PT_BR_DATE = new Intl.DateTimeFormat('pt-BR');
const PT_BR_CURRENCY = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

const STAGE_LABELS: Record<string, string> = {
  LEAD: 'Lead',
  MQL: 'Lead Qualificado',
  PROSPECT: 'Oportunidade',
  CUSTOMER: 'Cliente',
  INACTIVE: 'Inativo',
  CHURNED: 'Perdido',
};

const STATUS_CLASSES: Record<string, string> = {
  ACTIVE: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400',
  INACTIVE: 'bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400',
  CHURNED: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400',
};

interface ContactDetailPageProps {
  contactId: string;
}

export const ContactDetailPage: React.FC<ContactDetailPageProps> = ({ contactId }) => {
  const router = useRouter();
  const { data: contact, isLoading } = useContact(contactId);
  const { data: allDeals = [] } = useDeals();
  const { data: allActivities = [] } = useActivities();
  const { data: companies = [] } = useCompanies();
  const updateContact = useUpdateContact();

  const company = useMemo(
    () => companies.find(c => c.id === contact?.clientCompanyId || c.id === contact?.companyId),
    [companies, contact]
  );

  const contactDeals = useMemo(
    () => allDeals.filter(d => d.contactId === contactId),
    [allDeals, contactId]
  );

  const contactActivities = useMemo(() => {
    const dealIds = new Set(contactDeals.map(d => d.id));
    return allActivities
      .filter(a => dealIds.has(a.dealId))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10);
  }, [allActivities, contactDeals]);

  const totalValue = useMemo(
    () => contactDeals.filter(d => !d.isLost).reduce((sum, d) => sum + (d.value ?? 0), 0),
    [contactDeals]
  );

  const wonDeals = useMemo(() => contactDeals.filter(d => d.isWon), [contactDeals]);
  const openDeals = useMemo(() => contactDeals.filter(d => !d.isWon && !d.isLost), [contactDeals]);

  const ACTIVITY_ICONS: Record<string, string> = {
    CALL: '📞',
    MEETING: '👥',
    EMAIL: '✉️',
    TASK: '✅',
    NOTE: '📝',
    STATUS_CHANGE: '🔄',
  };

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center h-full">
        <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!contact) {
    return (
      <div className="p-8 text-center">
        <p className="text-slate-500 dark:text-slate-400 mb-4">Contato não encontrado.</p>
        <button onClick={() => router.back()} className="text-primary-600 dark:text-primary-400 hover:underline text-sm flex items-center gap-1 mx-auto">
          <ArrowLeft size={14} /> Voltar
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-[var(--color-bg)] pb-12">
      {/* Header */}
      <div className="bg-white dark:bg-dark-card border-b border-slate-200 dark:border-white/10 px-6 py-4">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white mb-4 transition-colors"
        >
          <ArrowLeft size={14} /> Contatos
        </button>
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900 dark:to-primary-800 text-primary-700 dark:text-primary-200 flex items-center justify-center font-bold text-xl shadow-sm shrink-0">
            {(contact.name || '?').charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white leading-tight">
              {contact.name}
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
              {contact.role || 'Cargo não informado'}
              {company && <> · <Link href={`/contacts/companies/${company.id}`} className="text-primary-600 dark:text-primary-400 hover:underline">{company.name}</Link></>}
            </p>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_CLASSES[contact.status] ?? STATUS_CLASSES.ACTIVE}`}>
                {contact.status === 'ACTIVE' ? 'Ativo' : contact.status === 'INACTIVE' ? 'Inativo' : 'Perdido'}
              </span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300">
                {STAGE_LABELS[contact.stage] ?? contact.stage}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: contact info */}
        <div className="lg:col-span-1 space-y-4">
          {/* Contact details card */}
          <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-white/10 rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wide mb-3">Informações</h2>
            {contact.email && (
              <a href={`mailto:${contact.email}`} className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                <Mail size={14} className="text-slate-400 shrink-0" />
                {contact.email}
              </a>
            )}
            {contact.phone && (
              <a href={`tel:${contact.phone}`} className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                <Phone size={14} className="text-slate-400 shrink-0" />
                {contact.phone}
              </a>
            )}
            {company && (
              <Link href={`/contacts/companies/${company.id}`} className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                <Building2 size={14} className="text-slate-400 shrink-0" />
                {company.name}
                {company.industry && <span className="text-slate-400 dark:text-slate-500 text-xs">· {company.industry}</span>}
              </Link>
            )}
            {contact.source && (
              <div className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                <Tag size={14} className="text-slate-400 shrink-0" />
                Origem: {contact.source}
              </div>
            )}
            {contact.createdAt && (
              <div className="flex items-center gap-2.5 text-sm text-slate-500 dark:text-slate-400">
                <Calendar size={14} className="text-slate-400 shrink-0" />
                Criado em {PT_BR_DATE.format(new Date(contact.createdAt))}
              </div>
            )}
            {contact.lastInteraction && (
              <div className="flex items-center gap-2.5 text-sm text-slate-500 dark:text-slate-400">
                <Clock size={14} className="text-slate-400 shrink-0" />
                Última interação {PT_BR_DATE.format(new Date(contact.lastInteraction))}
              </div>
            )}
          </div>

          {/* Stats card */}
          <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-white/10 rounded-xl p-5">
            <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wide mb-3">Resumo</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center p-3 bg-slate-50 dark:bg-white/5 rounded-lg">
                <p className="text-2xl font-bold font-mono text-slate-900 dark:text-white">{openDeals.length}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Negócios abertos</p>
              </div>
              <div className="text-center p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                <p className="text-2xl font-bold font-mono text-emerald-700 dark:text-emerald-400">{wonDeals.length}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Fechados</p>
              </div>
              <div className="col-span-2 text-center p-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
                <p className="text-xl font-bold font-mono text-primary-700 dark:text-primary-400">{PT_BR_CURRENCY.format(totalValue)}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Valor total (abertos + ganhos)</p>
              </div>
            </div>
          </div>

          {contact.notes && (
            <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-white/10 rounded-xl p-5">
              <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wide mb-2">Notas</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">{contact.notes}</p>
            </div>
          )}
        </div>

        {/* Right: deals + activities */}
        <div className="lg:col-span-2 space-y-6">
          {/* Deals */}
          <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
              <h2 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Briefcase size={16} className="text-slate-400" /> Negócios
                <span className="text-xs font-normal text-slate-400 dark:text-slate-500">({contactDeals.length})</span>
              </h2>
            </div>
            {contactDeals.length === 0 ? (
              <div className="px-5 py-10 text-center text-slate-400 dark:text-slate-500 text-sm">
                Nenhum negócio vinculado
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-white/5">
                {contactDeals.map(deal => (
                  <li key={deal.id} className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/50 dark:hover:bg-white/5 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-2 h-2 rounded-full shrink-0 ${deal.isWon ? 'bg-emerald-500' : deal.isLost ? 'bg-red-400' : 'bg-blue-500'}`} />
                      <div className="min-w-0">
                        <button
                          onClick={() => router.push(`/boards?deal=${deal.id}`)}
                          className="text-sm font-medium text-slate-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 transition-colors truncate block text-left"
                        >
                          {deal.title}
                        </button>
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                          {deal.isWon ? '✓ Ganho' : deal.isLost ? '✗ Perdido' : 'Aberto'}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-bold font-mono text-slate-700 dark:text-slate-200 shrink-0">
                      {PT_BR_CURRENCY.format(deal.value ?? 0)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Recent activities */}
          <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-white/5">
              <h2 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Activity size={16} className="text-slate-400" /> Atividades recentes
              </h2>
            </div>
            {contactActivities.length === 0 ? (
              <div className="px-5 py-10 text-center text-slate-400 dark:text-slate-500 text-sm">
                Nenhuma atividade registrada
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-white/5">
                {contactActivities.map(activity => (
                  <li key={activity.id} className="px-5 py-3 flex items-start gap-3">
                    <span className="text-base mt-0.5 shrink-0">{ACTIVITY_ICONS[activity.type] ?? '•'}</span>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium ${activity.completed ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-900 dark:text-white'}`}>
                        {activity.title}
                      </p>
                      {activity.description && (
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 truncate">{activity.description}</p>
                      )}
                    </div>
                    <span className="text-xs text-slate-400 dark:text-slate-500 shrink-0 mt-0.5">
                      {PT_BR_DATE.format(new Date(activity.date))}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
