import Link from 'next/link';
import { Utensils, Shield, Zap, QrCode, ArrowRight, BarChart3, ChefHat } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-rose-500 selection:text-white">
      {/* Header Navigation */}
      <header className="border-b border-slate-800/60 glass-panel sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-600 to-rose-400 flex items-center justify-center shadow-lg shadow-rose-500/30">
              <Utensils className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">
              Menu<span className="text-rose-500">Play</span>
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <Link
              href="/login"
              className="px-5 py-2.5 text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Entrar
            </Link>
            <Link
              href="/register"
              className="px-5 py-2.5 text-sm font-semibold text-white gradient-button rounded-xl shadow-lg shadow-rose-500/25 transition-all"
            >
              Criar Conta Grátis
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="relative pt-20 pb-24 overflow-hidden">
          {/* Subtle Background Glow */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-rose-600/15 rounded-full blur-[140px] pointer-events-none" />

          <div className="max-w-5xl mx-auto px-6 text-center relative z-10">
            <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold uppercase tracking-wider mb-8">
              <Zap className="w-3.5 h-3.5" />
              <span>Nova Versão Next.js 14 + NestJS Ultra Rápida</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white mb-6 leading-tight">
              O Cardápio Digital Perfeito Para o Seu <span className="gradient-text">Restaurante</span>
            </h1>

            <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
              Modernize seu atendimento com pedidos em tempo real via WebSockets, QR Code na mesa e um painel de gestão modular extremamente rápido.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/register"
                className="w-full sm:w-auto px-8 py-4 text-base font-bold text-white gradient-button rounded-xl shadow-xl shadow-rose-500/30 flex items-center justify-center space-x-2 group"
              >
                <span>Começar Agora Mesmo</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/demo/menu"
                className="w-full sm:w-auto px-8 py-4 text-base font-semibold text-slate-300 hover:text-white glass-card rounded-xl border border-slate-700/60 flex items-center justify-center space-x-2"
              >
                <QrCode className="w-5 h-5 text-rose-400" />
                <span>Ver Demonstração ao Vivo</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Feature Cards Grid */}
        <section className="py-20 bg-slate-900/40 border-t border-slate-800/60">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-white mb-4">Recursos Desenhados para Alta Performance</h2>
              <p className="text-slate-400 max-w-xl mx-auto">Tudo o que seu estabelecimento precisa para vender mais e simplificar a operação na cozinha.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="glass-card p-8 rounded-2xl">
                <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mb-6 text-rose-400">
                  <ChefHat className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">Painel KDS em Tempo Real</h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  Pedidos transmitidos instantaneamente para a cozinha usando WebSockets sem necessidade de atualização manual de página.
                </p>
              </div>

              <div className="glass-card p-8 rounded-2xl">
                <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mb-6 text-rose-400">
                  <QrCode className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">Cardápio por Subdomínio</h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  Cada restaurante possui seu link personalizado e exclusivo para clientes acessarem do celular via QR Code.
                </p>
              </div>

              <div className="glass-card p-8 rounded-2xl">
                <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mb-6 text-rose-400">
                  <BarChart3 className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">Relatórios & Métricas</h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  Acompanhe faturamento diário, produtos mais vendidos e tempo médio de preparo com facilidade.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/60 py-8 bg-slate-950 text-slate-500 text-sm text-center">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p>© 2026 MenuPlay. Todos os direitos reservados.</p>
          <div className="flex items-center space-x-6 text-slate-400">
            <span>Next.js 14</span>
            <span>•</span>
            <span>NestJS Monolith</span>
            <span>•</span>
            <span>PostgreSQL</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
