export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 max-w-5xl w-full items-center justify-between text-sm">
        <h1 className="text-4xl font-bold text-center mb-8">UDI CRM</h1>
        <p className="text-center text-lg text-muted-foreground">
          Unified Management System
        </p>
        <div className="flex justify-center gap-4 mt-8">
          <a
            href="/login"
            className="inline-flex items-center justify-center rounded-md bg-primary px-8 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Iniciar Sesión
          </a>
        </div>
      </div>
    </main>
  );
}
