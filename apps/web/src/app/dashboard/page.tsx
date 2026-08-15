'use client';

import { useState, useEffect } from 'react';
import DashboardNavbar from '@/components/DashboardNavbar';
import { Store, Layers, ShoppingBag, Clock, Plus, CheckCircle, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { api } from '@/lib/api';

export default function DashboardPage() {
  const [restaurant, setRestaurant] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await api.get('/restaurants/me');
        if (res.data && res.data.length > 0) {
          setRestaurant(res.data[0]);
        }
      } catch (err) {
        console.error("Erro ao carregar restaurante", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const totalCategories = restaurant?.categories?.length || 0;
  const totalProducts = restaurant?.categories?.reduce((acc: number, cat: any) => acc + (cat.products?.length || 0), 0) || 0;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <DashboardNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10">
        <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Visão Geral do Estabelecimento</h1>
            <p className="text-slate-400 text-sm mt-1">Acompanhe métricas em tempo real e gerencie seus produtos</p>
          </div>

          <div className="flex items-center space-x-3">
            <Link
              href="/dashboard/products"
              className="px-4 py-2.5 text-sm font-semibold text-white gradient-button rounded-xl shadow-lg shadow-rose-500/25 flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Novo Produto</span>
            </Link>
          </div>
        </div>

        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="glass-card p-6 rounded-2xl border border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Restaurante</span>
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                <Store className="w-5 h-5" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-white">{restaurant?.name || 'Meu Restaurante'}</h2>
            <p className="text-xs text-rose-400 font-mono mt-1">subdomínio: {restaurant?.subdomain || 'demo'}</p>
          </div>

          <div className="glass-card p-6 rounded-2xl border border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Total de Categorias</span>
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                <Layers className="w-5 h-5" />
              </div>
            </div>
            <h2 className="text-3xl font-bold text-white">{totalCategories}</h2>
            <p className="text-xs text-slate-400 mt-1">Categorias ativas no cardápio</p>
          </div>

          <div className="glass-card p-6 rounded-2xl border border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Total de Produtos</span>
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                <ShoppingBag className="w-5 h-5" />
              </div>
            </div>
            <h2 className="text-3xl font-bold text-white">{totalProducts}</h2>
            <p className="text-xs text-slate-400 mt-1">Itens disponíveis para venda</p>
          </div>
        </div>

        {/* Quick Actions & Shortcut Banner */}
        <div className="glass-panel p-8 rounded-2xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 flex-shrink-0">
              <CheckCircle className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Migração da Arquitetura Concluída com Sucesso</h3>
              <p className="text-sm text-slate-400 mt-1">Seu backend NestJS (Monólito Modular) com PostgreSQL e seu frontend Next.js 14 estão operantes.</p>
            </div>
          </div>

          <Link
            href="/dashboard/orders"
            className="px-6 py-3 text-sm font-semibold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl flex items-center space-x-2 transition-all"
          >
            <span>Ir para Pedidos Realtime (KDS)</span>
            <ArrowUpRight className="w-4 h-4 text-rose-400" />
          </Link>
        </div>
      </main>
    </div>
  );
}
