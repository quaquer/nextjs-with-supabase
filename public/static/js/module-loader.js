export class KitchenModuleLoader {
  #activeModule = null;
  #container;
  #title;
  #description;

  constructor({ container, title, description }) {
    this.#container = container;
    this.#title = title;
    this.#description = description;
  }

  async load(moduleId, options = {}) {
    await this.#unmountActiveModule();
    this.#setLoading(moduleId, options.description);

    const viewResponse = await fetch(`/modules/${moduleId}/view`, {
      headers: { Accept: "text/html" },
    });

    if (!viewResponse.ok) {
      this.#renderMissingModule(moduleId);
      return;
    }

    const html = await viewResponse.text();
    this.#container.innerHTML = html;

    try {
      const moduleScript = await import(`/modules/${moduleId}/${moduleId}.js`);
      this.#activeModule = moduleScript.createModule({
        root: this.#container,
        moduleId,
      });
      await this.#activeModule.mount();
    } catch (error) {
      console.error(`No se pudo iniciar el módulo ${moduleId}`, error);
      this.#container.innerHTML = `
        <div class="kitchen-empty-state kitchen-empty-state--error">
          <strong>No se pudo iniciar ${moduleId}</strong>
          <span>Revisá el JS independiente de este módulo.</span>
        </div>
      `;
    }
  }

  async #unmountActiveModule() {
    if (this.#activeModule?.unmount) {
      await this.#activeModule.unmount();
    }
    this.#activeModule = null;
  }

  #setLoading(moduleId, description) {
    if (this.#title) this.#title.textContent = this.#formatTitle(moduleId);
    if (this.#description) this.#description.textContent = description || "Cargando módulo.";
    this.#container.innerHTML = `
      <div class="kitchen-empty-state">
        <strong>Cargando ${this.#formatTitle(moduleId)}…</strong>
        <span>Se está cargando el parcial HTML y su JS propio.</span>
      </div>
    `;
  }

  #renderMissingModule(moduleId) {
    if (this.#title) this.#title.textContent = this.#formatTitle(moduleId);
    this.#container.innerHTML = `
      <div class="kitchen-empty-state">
        <strong>${this.#formatTitle(moduleId)} todavía no está generado</strong>
        <span>Este espacio queda reservado para desarrollar el módulo sin tocar los demás.</span>
      </div>
    `;
  }

  #formatTitle(moduleId) {
    return moduleId.charAt(0).toUpperCase() + moduleId.slice(1);
  }
}
