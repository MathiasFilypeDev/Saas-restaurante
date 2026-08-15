'use client';

import { useState, useEffect } from 'react';
import DashboardNavbar from '@/components/DashboardNavbar';
import { ShoppingBag, Plus, Trash2, Image as ImageIcon, DollarSign } from 'lucide-react';
import { api } from '@/lib/api';

export default function ProductsPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  async function loadCategories() {
    try {
      const resRest = await api.get('/restaurants/me');
      if (resRest.data && resRest.data.length > 0) {
        const restId = resRest.data[0].id;
        const resCat = await api.get(`/categories/restaurant/${restId}`);
        setCategories(resCat.data);
        if (resCat.data.length > 0) {
          setCategoryId(resCat.data[0].id);
          loadProducts(resCat.data[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    }
  }

  async function loadProducts(catId: string) {
    try {
      const res = await api.get(`/products/category/${catId}`);
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    }
  }

  const handleCategoryChange = (catId: string) => {
    setCategoryId(catId);
    loadProducts(catId);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price || !categoryId) return;
    setLoading(true);

    try {
      await api.post('/products', {
        name,
        description,
        price: parseFloat(price),
        imageUrl,
        categoryId,
      });
      setName('');
      setDescription('');
      setPrice('');
      setImageUrl('');
      loadProducts(categoryId);
    } catch (err) {
      console.error('Erro ao criar produto', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Deseja excluir este produto?')) {
      try {
        await api.delete(`/products/${id}`);
        loadProducts(categoryId);
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <DashboardNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Gestão de Produtos</h1>
          <p className="text-slate-400 text-sm mt-1">Cadastre e altere preços e disponibilidade dos itens do cardápio</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Product Form */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 h-fit">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center space-x-2">
              <Plus className="w-5 h-5 text-rose-500" />
              <span>Novo Produto</span>
            </h2>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Categoria</label>
                <select
                  value={categoryId}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 px-3.5 text-sm text-white focus:outline-none focus:border-rose-500"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Nome do Produto</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: X-Salada Especial"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 px-3.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Preço (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="29.90"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 px-3.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Descrição</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ingredientes e detalhes do prato..."
                  rows={2}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 px-3.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">URL da Foto</label>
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
                {loading ? 'Cadastrando...' : 'Cadastrar Produto'}
              </button>
            </form>
          </div>

          {/* Product List */}
          <div className="md:col-span-2">
            {products.length === 0 ? (
              <div className="glass-card p-12 rounded-2xl text-center border border-slate-800">
                <ShoppingBag className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-slate-300">Nenhum produto nesta categoria</h3>
                <p className="text-sm text-slate-500 mt-1">Selecione outra categoria ou cadastre um novo item.</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {products.map((prod) => (
                  <div key={prod.id} className="glass-card p-5 rounded-2xl border border-slate-800 flex items-start justify-between">
                    <div className="flex items-start space-x-4">
                      <div className="w-16 h-16 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 overflow-hidden flex-shrink-0">
                        {prod.imageUrl ? (
                          <img src={prod.imageUrl} alt={prod.name} className="w-full h-full object-cover" />
                        ) : (
                          <ImageIcon className="w-6 h-6" />
                        )}
                      </div>
                      <div>
                        <h4 className="font-bold text-white text-base">{prod.name}</h4>
                        <p className="text-xs text-slate-400 line-clamp-2 mt-0.5">{prod.description || 'Sem descrição'}</p>
                        <span className="text-sm font-extrabold text-rose-400 mt-2 block">
                          R$ {Number(prod.price).toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDelete(prod.id)}
                      className="p-2 text-slate-500 hover:text-rose-400 transition-colors"
                      title="Excluir Produto"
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
