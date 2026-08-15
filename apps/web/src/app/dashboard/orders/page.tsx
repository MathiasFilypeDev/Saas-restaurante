'use client';

import { useState, useEffect } from 'react';
import DashboardNavbar from '@/components/DashboardNavbar';
import { Clock, CheckCircle2, AlertCircle, ChefHat, PackageCheck, Flame } from 'lucide-react';
import { io, Socket } from 'socket.io-client';
import { api } from '@/lib/api';

export default function OrdersKdsPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [restaurantId, setRestaurantId] = useState<string>('');
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    async function initKDS() {
      try {
        const res = await api.get('/restaurants/me');
        if (res.data && res.data.length > 0) {
          const restId = res.data[0].id;
          setRestaurantId(restId);

          // Load initial orders
          const ordersRes = await api.get(`/orders/restaurant/${restId}`);
          setOrders(ordersRes.data);

          // Connect WebSockets to NestJS server
          const newSocket = io(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001');
          setSocket(newSocket);

          newSocket.on('connect', () => {
            console.log('⚡ Conectado ao WebSocket de Pedidos Realtime');
            newSocket.emit('joinRestaurantRoom', restId);
          });

          newSocket.on('newOrder', (newOrder: any) => {
            setOrders((prev) => [newOrder, ...prev]);
          });

          newSocket.on('orderStatusChanged', (updatedOrder: any) => {
            setOrders((prev) =>
              prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o)),
            );
          });

          return () => {
            newSocket.disconnect();
          };
        }
      } catch (err) {
        console.error('Erro ao conectar ao KDS', err);
      }
    }

    initKDS();
  }, []);

  const updateStatus = async (orderId: string, status: string) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status });
    } catch (err) {
      console.error('Erro ao atualizar status', err);
    }
  };

  const getOrdersByStatus = (status: string) => {
    return orders.filter((o) => o.status === status);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <DashboardNavbar />

      <main className="flex-1 max-w-[1600px] w-full mx-auto px-6 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center space-x-3">
              <span>Painel KDS em Tempo Real</span>
              <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" title="WebSocket Ativo" />
            </h1>
            <p className="text-slate-400 text-sm mt-1">Transmissão instantânea de novos pedidos da cozinha via WebSockets</p>
          </div>
        </div>

        {/* Kanban Board Columns */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* PENDING */}
          <div className="glass-panel p-4 rounded-2xl border border-amber-500/20 bg-amber-500/5">
            <div className="flex items-center justify-between pb-4 border-b border-amber-500/20 mb-4">
              <div className="flex items-center space-x-2 text-amber-400 font-bold">
                <Clock className="w-5 h-5" />
                <span>Pendentes</span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400">
                {getOrdersByStatus('PENDING').length}
              </span>
            </div>

            <div className="space-y-4">
              {getOrdersByStatus('PENDING').map((order) => (
                <div key={order.id} className="glass-card p-4 rounded-xl border border-slate-800">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-mono text-xs font-bold text-rose-400">#{order.orderNumber}</span>
                    <span className="text-xs text-slate-400">{new Date(order.createdAt).toLocaleTimeString()}</span>
                  </div>
                  <h4 className="font-bold text-white text-base">{order.customerName}</h4>
                  {order.tableNumber && <p className="text-xs text-amber-400 font-semibold mt-0.5">Mesa: {order.tableNumber}</p>}

                  <div className="my-3 py-2 border-y border-slate-800 space-y-1">
                    {order.items?.map((item: any) => (
                      <div key={item.id} className="text-xs text-slate-300 flex justify-between">
                        <span>{item.quantity}x {item.productName}</span>
                        <span className="font-mono text-slate-400">R$ {Number(item.totalPrice).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between items-center mt-3">
                    <span className="text-sm font-extrabold text-white">R$ {Number(order.total).toFixed(2)}</span>
                    <button
                      onClick={() => updateStatus(order.id, 'PREPARING')}
                      className="px-3 py-1.5 text-xs font-bold text-white bg-amber-600 hover:bg-amber-500 rounded-lg transition-all"
                    >
                      Iniciar Preparo
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* PREPARING */}
          <div className="glass-panel p-4 rounded-2xl border border-blue-500/20 bg-blue-500/5">
            <div className="flex items-center justify-between pb-4 border-b border-blue-500/20 mb-4">
              <div className="flex items-center space-x-2 text-blue-400 font-bold">
                <ChefHat className="w-5 h-5" />
                <span>Em Preparo</span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/20 text-blue-400">
                {getOrdersByStatus('PREPARING').length}
              </span>
            </div>

            <div className="space-y-4">
              {getOrdersByStatus('PREPARING').map((order) => (
                <div key={order.id} className="glass-card p-4 rounded-xl border border-slate-800">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-mono text-xs font-bold text-rose-400">#{order.orderNumber}</span>
                    <span className="text-xs text-slate-400">{new Date(order.createdAt).toLocaleTimeString()}</span>
                  </div>
                  <h4 className="font-bold text-white text-base">{order.customerName}</h4>

                  <div className="my-3 py-2 border-y border-slate-800 space-y-1">
                    {order.items?.map((item: any) => (
                      <div key={item.id} className="text-xs text-slate-300 flex justify-between">
                        <span>{item.quantity}x {item.productName}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between items-center mt-3">
                    <span className="text-sm font-extrabold text-white">R$ {Number(order.total).toFixed(2)}</span>
                    <button
                      onClick={() => updateStatus(order.id, 'READY')}
                      className="px-3 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-all"
                    >
                      Pronto para Entrega
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* READY */}
          <div className="glass-panel p-4 rounded-2xl border border-purple-500/20 bg-purple-500/5">
            <div className="flex items-center justify-between pb-4 border-b border-purple-500/20 mb-4">
              <div className="flex items-center space-x-2 text-purple-400 font-bold">
                <Flame className="w-5 h-5" />
                <span>Pronto</span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-500/20 text-purple-400">
                {getOrdersByStatus('READY').length}
              </span>
            </div>

            <div className="space-y-4">
              {getOrdersByStatus('READY').map((order) => (
                <div key={order.id} className="glass-card p-4 rounded-xl border border-slate-800">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-mono text-xs font-bold text-rose-400">#{order.orderNumber}</span>
                  </div>
                  <h4 className="font-bold text-white text-base">{order.customerName}</h4>

                  <div className="flex justify-between items-center mt-4">
                    <span className="text-sm font-extrabold text-white">R$ {Number(order.total).toFixed(2)}</span>
                    <button
                      onClick={() => updateStatus(order.id, 'DELIVERED')}
                      className="px-3 py-1.5 text-xs font-bold text-white bg-purple-600 hover:bg-purple-500 rounded-lg transition-all"
                    >
                      Finalizar Entrega
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* DELIVERED */}
          <div className="glass-panel p-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/5">
            <div className="flex items-center justify-between pb-4 border-b border-emerald-500/20 mb-4">
              <div className="flex items-center space-x-2 text-emerald-400 font-bold">
                <PackageCheck className="w-5 h-5" />
                <span>Concluídos</span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400">
                {getOrdersByStatus('DELIVERED').length}
              </span>
            </div>

            <div className="space-y-4">
              {getOrdersByStatus('DELIVERED').map((order) => (
                <div key={order.id} className="glass-card p-4 rounded-xl border border-slate-800 opacity-70">
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-mono text-xs text-slate-400">#{order.orderNumber}</span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  </div>
                  <h4 className="font-semibold text-slate-200 text-sm">{order.customerName}</h4>
                  <span className="text-xs text-emerald-400 font-mono mt-1 block">Entregue</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
