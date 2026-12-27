import { Outlet, useLocation } from '@tanstack/react-router';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/sections/Footer';

export function Layout() {
  const { pathname } = useLocation();
  // Головна — самодостатня вітрина зі своєю навігацією та футером
  const isShowcase = pathname === '/';

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)] flex flex-col">
      {!isShowcase && <Header />}
      <main className="flex-1">
        <Outlet />
      </main>
      {!isShowcase && <Footer />}
    </div>
  );
}