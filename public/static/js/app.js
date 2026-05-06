import { KitchenModuleLoader } from "./module-loader.js";

const moduleDescriptions = {
  shopping: "Lista rápida de compras con categorías, botones frecuentes y borrado al marcar listo.",
  recipes: "Módulo pendiente: recetas.",
  timer: "Módulo pendiente: timer.",
  audio: "Módulo pendiente: audio.",
  stock: "Módulo pendiente: stock.",
  weather: "Módulo pendiente: clima.",
};

const loader = new KitchenModuleLoader({
  container: document.querySelector("#module-container"),
  title: document.querySelector("[data-active-module-title]"),
  description: document.querySelector("[data-active-module-description]"),
});

async function refreshSummary(moduleId) {
  const target = document.querySelector(`[data-module-summary="${moduleId}"]`);
  if (!target) return;

  try {
    const response = await fetch(`/api/${moduleId}/summary`, {
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      target.textContent = "Pendiente";
      return;
    }

    const summary = await response.json();
    target.textContent = summary.label || "Sin resumen";
  } catch {
    target.textContent = "Pendiente";
  }
}

function bindNavigation() {
  document.querySelectorAll("[data-module-button]").forEach((button) => {
    button.addEventListener("click", async () => {
      const moduleId = button.dataset.module;
      if (!moduleId) return;

      document
        .querySelectorAll("[data-module-button]")
        .forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");

      await loader.load(moduleId, {
        description: moduleDescriptions[moduleId] || "Módulo independiente.",
      });
      await refreshSummary(moduleId);
    });
  });
}

async function initDashboard() {
  bindNavigation();
  await Promise.all(
    Object.keys(moduleDescriptions).map((moduleId) => refreshSummary(moduleId)),
  );
}

initDashboard();
