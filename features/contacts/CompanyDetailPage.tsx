'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, Globe, Building2, Users, Briefcase, ExternalLink,
  Calendar, Mail, Phone, DollarSign,
} from 'lucide-react';
import { useCompanies, useContactsByCompany } from '@/lib/query/hooks/useContactsQuery';
import { useDeals } from '@/lib/query/hooks/useDealsQuery';

const PT_BR_DATE = new Intl.DateTimeFormat('pt-BR');
const PT_BR_CURRENCY = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

interface CompanyDetailPageProps {
  companyId: string;
}

export const CompanyDetailPage: React.FC<CompanyDetailPageProps> = ({ companyId }) => {
  const router = useRouter();
  const { data: companies = [], isLoading } = useCompanies();
  const { data: contacts = [] } = useContactsByCompany(companyId);
  const { data: allDeals = [] } = useDeals();

  const company = useMemo(() => companies.find(c => c.id === companyId), [companies, companyId]);

  const companyDeals = useMemo(
    () => allDeals.filter(d => d.clientCompanyId === companyId),
    [allDeals, companyId]
  );

  const openDeals = useMemo(() => companyDeals.filter(d => !d.isWon && !d.isLost), [companyDeals]);
  const wonDeals = useMemo(() => companyDeals.filter(d => d.isWon), [companyDeals]);
  const totalValue = useMemo(
    () => companyDeals.filter(d => !d.isLost).reduce((s, d) => s + (d.value ?? 0), 0),
    [companyDeals]
  );

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center h-full">
        <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!company) {
    return (
      <div className="p-8 text-center">
        <p className="text-slate-500 dark:text-slate-400 mb-4">Empresa não encontrada.</p>
        <button onClick={() => router.back()} className="text-primary-600 dark:text-primary-400 hover:underline text-sm flex items-center gap-1 mx-auto">
          <ArrowLeft size={14} /> Voltar
        </button>
      </div>
    );
  }

  const website = company.website?.startsWith('http') ? company.website : company.website ? `https://${company.website}` : null;

  return (
    <div className="min-h-full bg-[var(--color-bg)] pb-12">
      {/* Header */}
      <div className="bg-white dark:bg-dark-card border-b border-slate-200 dark:border-white/10 px-6 py-4">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white mb-4 transition-colors"
        >
          <ArrowLeft size={14} /> Empresas
        </button>
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-600 text-slate-600 dark:text-slate-200 flex items-center justify-center shadow-sm shrink-0">
            <Building2 size={24} />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white leading-tight">
              {company.name}
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
              {company.industry || 'Setor não informado'}
            </p>
            {website && (
              <a
                href={website}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1 mt-1"
              >
                <Globe size={12} />
                {company.website}
                <ExternalLink size={10} />
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: company info + stats */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-white/10 rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wide mb-3">Informações</h2>
            {company.industry && (
              <div className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                <Building2 size={14} className="text-slate-400 shrink-0" />
                {company.industry}
              </div>
            )}
            {website && (
              <a href={website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-sm text-primary-600 dark:text-primary-400 hover:underline">
                <Globe size={14} className="text-slate-400 shrink-0" />
                {company.website}
              </a>
            )}
            {company.createdAt && (
              <div className="flex items-center gap-2.5 text-sm text-slate-500 dark:text-slate-400">
                <Calendar size={14} className="text-slate-400 shrink-0" />
                Criada em {PT_BR_DATE.format(new Date(company.createdAt))}
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-white/10 rounded-xl p-5">
            <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wide mb-3">Resumo</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center p-3 bg-slate-50 dark:bg-white/5 rounded-lg">
                <p className="text-2xl font-bold font-mono text-slate-900 dark:text-white">{contacts.length}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Contatos</p>
              </div>
              <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <p className="text-2xl font-bold font-mono text-blue-700 dark:text-blue-400">{openDeals.length}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Negócios abertos</p>
              </div>
              <div className="text-center p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                <p className="text-2xl font-bold font-mono text-emerald-700 dark:text-emerald-400">{wonDeals.length}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Fechados</p>
              </div>
              <div className="text-center p-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
                <p className="text-base font-bold font-mono text-primary-700 dark:text-primary-400 leading-tight">{PT_BR_CURRENCY.format(totalValue)}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Valor total</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: contacts + deals */}
        <div className="lg:col-span-2 space-y-6">
          {/* Contacts at company */}
          <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-white/5">
              <h2 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Users size={16} className="text-slate-400" /> Contatos
                <span className="text-xs font-normal text-slate-400 dark:text-slate-500">({contacts.length})</span>
              </h2>
            </div>
            {contacts.length === 0 ? (
              <div className="px-5 py-10 text-center text-slate-400 dark:text-slate-500 text-sm">
                Nenhum contato vinculado
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-white/5">
                {contacts.map(contact => (
                  <li key={contact.id} className="px-5 py-3.5 flex items-center gap-3 hover:bg-slate-50/50 dark:hover:bg-white/5 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900 dark:to-primary-800 text-primary-700 dark:text-primary-200 flex items-center justify-center text-sm font-bold shrink-0">
                      {(contact.name || '?').charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/contacts/${contact.id}`}
                        className="text-sm font-medium text-slate-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                      >
                        {contact.name}
                      </Link>
                      <p className="text-xs text-slate-400 dark:text-slate-500">{contact.role || 'Cargo não informado'}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {contact.email && (
                        <a href={`mailto:${contact.email}`} className="text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors" title={contact.email}>
                          <Mail size={14} />
                        </a>
                      )}
                      {contact.phone && (
                        <a href={`tel:${contact.phone}`} className="text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors" title={contact.phone}>
                          <Phone size={14} />
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Deals */}
          <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-white/5">
              <h2 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Briefcase size={16} className="text-slate-400" /> Negócios
                <span className="text-xs font-normal text-slate-400 dark:text-slate-500">({companyDeals.length})</span>
              </h2>
            </div>
            {companyDeals.length === 0 ? (
              <div className="px-5 py-10 text-center text-slate-400 dark:text-slate-500 text-sm">
                Nenhum negócio vinculado
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-white/5">
                {companyDeals.map(deal => (
                  <li key={deal.id} className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/50 dark:hover:bg-white/5 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-2 h-2 rounded-full shrink-0 ${deal.isWon ? 'bg-emerald-500' : deal.isLost ? 'bg-red-400' : 'bg-blue-500'}`} />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{deal.title}</p>
                        <p className="text-xs text-slate-400 dark:text-slate-500">
                          {deal.isWon ? '✓ Ganho' : deal.isLost ? '✗ Perdido' : 'Aberto'}
                          {deal.createdAt && ` · ${PT_BR_DATE.format(new Date(deal.createdAt))}`}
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
        </div>
      </div>
    </div>
  );
};
