export const metadata = { title: "RNAVAV", description: "Panel Maestro RNAVAV" };

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <div className="min-h-screen">
          <div className="mx-auto max-w-6xl px-4 py-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-cyan-400 to-indigo-500" />
                <div>
                  <div className="text-lg font-semibold">RNAVAV</div>
                  <div className="text-xs text-zinc-400">Panel Maestro</div>
                </div>
              </div>
              <div className="text-xs text-zinc-500">Modo PRO</div>
            </div>
            <div className="mt-8">{children}</div>
          </div>
        </div>
      </body>
    </html>
  );
}
