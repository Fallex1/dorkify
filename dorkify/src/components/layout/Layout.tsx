import React from 'react';

export const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="p-4 bg-surface">
        <h1 className="text-2xl font-serif text-textPrimary">Dorkify</h1>
      </header>
      <main className="flex-1 p-4">
        {children}
      </main>
      <footer className="p-4 bg-surfaceRaised text-center text-xs text-textSecondary">
        © 2026 Dorkify. Free, static, client-side.
      </footer>
    </div>
  );
};
