'use client';

import { useState, useEffect } from 'react';
import DashboardNavbar from '@/components/DashboardNavbar';
import { Layers, Plus, Trash2, Edit3, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { api } from '@/lib/api';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [restaurantId, setRestaurantId] = useState<string>('');
  const [name, setName] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const resRest = await api.get('/restaurants/me');
      if (resRest.data && resRest.data.length > 0) {
        const rest = resRest.data[0];
        setRestaurantId(rest.id);
        const resCat = await api.get(`/categories/restaurant/${rest.id}`);
        setCategories(resCat.data);
      }
    } catch (err) {
      console.error(err);
    }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !restaurantId) return;
    setLoading(true);

    try {
      await api.post('/categories', {
        name,
        imageUrl,
        restaurantId,
      });
      setName('');
      setImageUrl('');
      loadData();
    } catch (err) {
      console.error('Erro ao criar categoria', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Deseja realmente excluir esta categoria?')) {
      try {
        await api.delete(`/categories/${id}`);
        loadData();
      } catch (err) {
        console.error('Erro ao deletar categoria', err);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <DashboardNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Gestão de Categorias</h1>
          <p className="text-slate-400 text-sm mt-1">Organize seu cardápio em seções (ex: Lanches, Bebidas, Sobremesas)</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Create Category Form */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 h-fit">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center space-x-2">
              <Plus className="w-5 h-5 text-rose-500" />
              <span>Nova Categoria</span>
            </h2>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Nome da Categoria</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Hambúrgueres Artesanais"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 px-3.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">URL da Imagem (Opcional)</label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 px-3.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 text-sm font-bold text-white gradient-button rounded-xl shadow-lg shadow-rose-500/25 transition-all disabled:opacity-50"
              >
                {loading ? 'Salvando...' : 'Adicionar Categoria'}
              </button>
            </form>
          </div>

          {/* Categories Grid */}
          <div className="md:col-span-2">
            {categories.length === 0 ? (
              <div className="glass-card p-12 rounded-2xl text-center border border-slate-800">
                <Layers className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-slate-300">Nenhuma categoria cadastrada</h3>
                <p className="text-sm text-slate-500 mt-1">Crie sua primeira categoria utilizando o formulário ao lado.</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {categories.map((cat) => (
                  <div key={cat.id} className="glass-card p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 overflow-hidden flex-shrink-0">
                        {cat.imageUrl ? (
                          <img src={cat.imageUrl} alt={cat.name} className="w-full h-full object-cover" />
                        ) : (
                          <ImageIcon className="w-6 h-6" />
                        )}
                      </div>
                      <div>
                        <h4 className="font-bold text-white">{cat.name}</h4>
                        <span className="text-xs text-slate-400">{cat.products?.length || 0} produtos</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDelete(cat.id)}
                      className="p-2 text-slate-500 hover:text-rose-400 transition-colors"
                      title="Excluir Categoria"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
