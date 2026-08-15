'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Utensils, ShoppingBag, Plus, Minus, Trash2, CheckCircle, Clock, ChevronRight, X, Phone, MapPin } from 'lucide-react';
import { api } from '@/lib/api';

export default function PublicMenuPage() {
  const params = useParams();
  const subdomain = params?.subdomain as string || 'demo';

  const [restaurant, setRestaurant] = useState<any>(null);
  const [cart, setCart] = useState<any[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [orderCreated, setOrderCreated] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadMenu() {
      try {
        const res = await api.get(`/restaurants/public/${subdomain}`);
        setRestaurant(res.data);
      } catch (err) {
        console.error('Erro ao carregar restaurante público', err);
      } finally {
        setLoading(false);
      }
    }
    loadMenu();
  }, [subdomain]);

  const addToCart = (product: any) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean),
    );
  };

  const totalCart = cart.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0,
  );

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || cart.length === 0 || !restaurant) return;

    try {
      const payload = {
        customerName,
        customerPhone,
        tableNumber,
        notes,
        restaurantId: restaurant.id,
        items: cart.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
      };

      const res = await api.post('/orders', payload);
      setOrderCreated(res.data);
      setCart([]);
      setIsCartOpen(false);
    } catch (err) {
      console.error('Erro ao enviar pedido', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 border-4 border-rose-500 border-t-transparent rounded-full animate-spin" />
          <span>Carregando cardápio...</span>
        </div>
      </div>
    );
  }

  if (orderCreated) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 text-center">
        <div className="glass-panel p-8 rounded-2xl max-w-md w-full border border-slate-800">
          <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-center text-emerald-400 mx-auto mb-4">
            <CheckCircle className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-extrabold text-white mb-2">Pedido Recebido com Sucesso!</h2>
          <p className="text-sm text-slate-400 mb-6">
            Obrigado, <strong className="text-white">{orderCreated.customerName}</strong>. Seu pedido <span className="text-rose-400 font-mono font-bold">#{orderCreated.orderNumber}</span> já foi enviado diretamente para a cozinha.
          </p>

          <div className="bg-slate-900 p-4 rounded-xl text-left border border-slate-800 mb-6 space-y-2">
            <div className="flex justify-between text-xs text-slate-400">
              <span>Status do Pedido:</span>
              <span className="text-amber-400 font-bold uppercase">{orderCreated.status}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-slate-800">
              <span>Total:</span>
              <span className="text-rose-400">R$ {Number(orderCreated.total).toFixed(2)}</span>
            </div>
          </div>

          <button
            onClick={() => setOrderCreated(null)}
            className="w-full py-3 text-sm font-bold text-white gradient-button rounded-xl shadow-lg shadow-rose-500/25"
          >
            Fazer Outro Pedido
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-24">
      {/* Restaurant Header Banner */}
      <header className="relative bg-gradient-to-b from-slate-900 to-slate-950 border-b border-slate-800/80 pt-12 pb-8 px-6">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6 text-center md:text-left">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-rose-600 to-rose-400 flex items-center justify-center text-white font-bold text-3xl shadow-xl shadow-rose-500/20">
            {restaurant?.name?.charAt(0) || 'R'}
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-white">{restaurant?.name || 'Cardápio Digital'}</h1>
            <p className="text-slate-400 text-sm mt-1">{restaurant?.description || 'Seja bem-vindo! Faça seu pedido diretamente da mesa.'}</p>
            {restaurant?.phone && (
              <div className="flex items-center space-x-2 text-xs text-slate-400 mt-3 justify-center md:justify-start">
                <Phone className="w-3.5 h-3.5 text-rose-400" />
                <span>{restaurant.phone}</span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Menu Content */}
      <main className="max-w-4xl mx-auto px-6 pt-10">
        {restaurant?.categories?.length === 0 ? (
          <div className="text-center py-16 text-slate-500">
            Nenhum produto cadastrado no momento.
          </div>
        ) : (
          restaurant?.categories?.map((cat: any) => (
            <section key={cat.id} className="mb-12">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center space-x-2 border-b border-slate-800/80 pb-3">
                <Utensils className="w-5 h-5 text-rose-500" />
                <span>{cat.name}</span>
              </h2>

              <div className="grid sm:grid-cols-2 gap-4">
                {cat.products?.map((prod: any) => (
                  <div
                    key={prod.id}
                    className="glass-card p-5 rounded-2xl border border-slate-800 flex justify-between items-start group"
                  >
                    <div className="pr-4 flex-1">
                      <h3 className="font-bold text-white text-base group-hover:text-rose-400 transition-colors">
                        {prod.name}
                      </h3>
                      {prod.description && (
                        <p className="text-xs text-slate-400 mt-1 line-clamp-2">{prod.description}</p>
                      )}
                      <span className="text-base font-extrabold text-rose-400 mt-3 block">
                        R$ {Number(prod.price).toFixed(2)}
                      </span>
                    </div>

                    <button
                      onClick={() => addToCart(prod)}
                      className="p-3 rounded-xl bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white border border-rose-500/20 transition-all flex items-center justify-center flex-shrink-0"
                      title="Adicionar ao Carrinho"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          ))
        )}
      </main>

      {/* Floating Cart Button Bar */}
      {cart.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-full max-w-md px-6 z-40">
          <button
            onClick={() => setIsCartOpen(true)}
            className="w-full py-4 px-6 rounded-2xl text-white font-bold gradient-button shadow-2xl shadow-rose-500/40 flex items-center justify-between"
          >
            <div className="flex items-center space-x-3">
              <span className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold">
                {cart.reduce((a, b) => a + b.quantity, 0)}
              </span>
              <span>Ver Meu Pedido</span>
            </div>
            <span className="text-lg">R$ {totalCart.toFixed(2)}</span>
          </button>
        </div>
      )}

      {/* Cart Modal / Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="glass-panel w-full max-w-lg rounded-t-3xl sm:rounded-3xl border border-slate-800 p-6 max-h-[90vh] flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex justify-between items-center pb-4 border-b border-slate-800 mb-6">
                <h3 className="text-xl font-bold text-white flex items-center space-x-2">
                  <ShoppingBag className="w-5 h-5 text-rose-500" />
                  <span>Seu Pedido</span>
                </h3>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="p-2 text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Items List */}
              <div className="space-y-4 mb-6">
                {cart.map((item) => (
                  <div key={item.product.id} className="flex justify-between items-center bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                    <div>
                      <h4 className="font-bold text-white text-sm">{item.product.name}</h4>
                      <span className="text-xs text-rose-400 font-mono">
                        R$ {Number(item.product.price * item.quantity).toFixed(2)}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => updateQuantity(item.product.id, -1)}
                        className="w-7 h-7 rounded-lg bg-slate-800 text-slate-300 flex items-center justify-center hover:bg-slate-700"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-sm font-bold text-white w-5 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.product.id, 1)}
                        className="w-7 h-7 rounded-lg bg-slate-800 text-slate-300 flex items-center justify-center hover:bg-slate-700"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Customer details form */}
              <form id="checkout-form" onSubmit={handleCheckout} className="space-y-4 pt-4 border-t border-slate-800">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Seu Nome</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ex: João da Silva"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 px-3 text-sm text-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Número da Mesa</label>
                    <input
                      type="text"
                      value={tableNumber}
                      onChange={(e) => setTableNumber(e.target.value)}
                      placeholder="Mesa 05"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 px-3 text-sm text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Telefone (WhatsApp)</label>
                    <input
                      type="text"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="(11) 99999-9999"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 px-3 text-sm text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Observações</label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Sem cebola, ponto da carne, etc..."
                    rows={2}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 px-3 text-sm text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
              </form>
            </div>

            <div className="pt-6 border-t border-slate-800 mt-4">
              <div className="flex justify-between items-center mb-4 text-base font-extrabold text-white">
                <span>Total a Pagar:</span>
                <span className="text-xl text-rose-400">R$ {totalCart.toFixed(2)}</span>
              </div>
              <button
                type="submit"
                form="checkout-form"
                className="w-full py-4 text-sm font-bold text-white gradient-button rounded-xl shadow-xl shadow-rose-500/30"
              >
                Confirmar e Enviar Pedido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
