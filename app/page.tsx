import Script from "next/script";

const modules = [
  {
    id: "shopping",
    label: "Compras",
    description: "Lista rápida con categorías y productos frecuentes.",
  },
  {
    id: "recipes",
    label: "Recetas",
    description: "Pendiente de definición del módulo.",
  },
  {
    id: "timer",
    label: "Timer",
    description: "Pendiente de definición del módulo.",
  },
  {
    id: "audio",
    label: "Audio",
    description: "Pendiente de definición del módulo.",
  },
  {
    id: "stock",
    label: "Stock",
    description: "Pendiente de definición del módulo.",
  },
  {
    id: "weather",
    label: "Clima",
    description: "Pendiente de definición del módulo.",
  },
];

export default function Home() {
  return (
    <main className="kitchen-shell" data-kitchen-app>
      <header className="kitchen-hero">
        <div>
          <p className="kitchen-eyebrow">Panel modular de cocina</p>
          <h1>Dashboard para tablet</h1>
          <p>
            El panel principal solo navega entre módulos y muestra resúmenes.
            Cada módulo mantiene su UI, endpoints y lógica de forma independiente.
          </p>
        </div>
        <div className="kitchen-status-card" aria-live="polite">
          <span>Modo</span>
          <strong>Desacoplado</strong>
        </div>
      </header>

      <section className="kitchen-grid" aria-label="Módulos disponibles">
        {modules.map((module) => (
          <button
            className="kitchen-module-card"
            data-module-button
            data-module={module.id}
            key={module.id}
            type="button"
          >
            <span>{module.label}</span>
            <small>{module.description}</small>
            <strong data-module-summary={module.id}>Cargando resumen…</strong>
          </button>
        ))}
      </section>

      <section className="kitchen-workspace" aria-live="polite">
        <div className="kitchen-workspace-header">
          <div>
            <p className="kitchen-eyebrow">Módulo activo</p>
            <h2 data-active-module-title>Elegí una opción</h2>
          </div>
          <p data-active-module-description>
            Seleccioná un módulo para cargar su HTML parcial y su JS propio.
          </p>
        </div>
        <div id="module-container" className="kitchen-module-container">
          <div className="kitchen-empty-state">
            <strong>Sin módulo cargado</strong>
            <span>El dashboard no contiene lógica de negocio.</span>
          </div>
        </div>
      </section>

      <Script src="/static/js/app.js" strategy="afterInteractive" type="module" />
    </main>
  );
}
