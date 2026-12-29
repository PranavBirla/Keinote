import React from 'react';
import { Header } from './Header';

interface StudioLayoutProps {
  children: React.ReactNode;
}

export function StudioLayout({ children }: StudioLayoutProps) {
  return (
    <div className="relative min-h-[100dvh] w-full flex flex-col bg-[var(--background)] overflow-x-hidden">
      {/* Soft ambient background */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute -top-[18%] left-[12%] h-[520px] w-[520px] rounded-full opacity-40 blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(216,197,165,0.45) 0%, rgba(247,245,239,0) 70%)' }}
        />
        <div
          className="absolute bottom-[-15%] right-[8%] h-[460px] w-[460px] rounded-full opacity-35 blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(238,234,225,0.9) 0%, rgba(247,245,239,0) 70%)' }}
        />
      </div>

      <div className="relative z-10 flex min-h-[100dvh] flex-col">
        <Header />
        <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-stretch justify-center gap-5 px-3 py-5 sm:gap-6 sm:px-6 sm:py-7">
          {children}
        </main>

        <footer className="relative z-10 flex w-full items-center justify-center px-2 pb-2 sm:pb-5">
        </footer>
      </div>
    </div>
  );
}
