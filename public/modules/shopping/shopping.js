export function createModule({ root }) {
  const state = {
    items: [],
    categories: [],
    quickItems: [],
  };

  const elements = {};

  async function requestJson(url, options = {}) {
    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    });

    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      throw new Error(payload.message || "Error en el módulo Compras.");
    }

    if (response.status === 204) return null;
    return response.json();
  }

  async function loadShoppingData() {
    const payload = await requestJson("/api/shopping");
    state.items = payload.items || [];
    state.categories = payload.categories || [];
    state.quickItems = payload.quickItems || [];
    renderAll();
  }

  function collectElements() {
    elements.form = root.querySelector("[data-shopping-form]");
    elements.name = root.querySelector("[data-shopping-name]");
    elements.category = root.querySelector("[data-shopping-category]");
    elements.quickList = root.querySelector("[data-shopping-quick-list]");
    elements.categoryList = root.querySelector("[data-shopping-category-list]");
    elements.list = root.querySelector("[data-shopping-list]");
    elements.toggleMaintenance = root.querySelector("[data-shopping-toggle-maintenance]");
    elements.maintenance = root.querySelector("[data-shopping-maintenance]");
  }

  function bindEvents() {
    elements.form.addEventListener("submit", handleManualSubmit);
    elements.quickList.addEventListener("click", handleQuickItemClick);
    elements.list.addEventListener("click", handleListClick);
    elements.toggleMaintenance.addEventListener("click", () => {
      elements.maintenance.classList.toggle("is-open");
    });
  }

  async function handleManualSubmit(event) {
    event.preventDefault();
    const name = elements.name.value;
    const category = elements.category.value;
    await addItem({ name, category });
    elements.form.reset();
    elements.category.value = state.categories[0] || "Otros";
    elements.name.focus();
  }

  async function handleQuickItemClick(event) {
    const button = event.target.closest("[data-quick-name]");
    if (!button) return;

    await addItem({
      name: button.dataset.quickName,
      category: button.dataset.quickCategory || "Otros",
    });
  }

  async function handleListClick(event) {
    const doneButton = event.target.closest("[data-shopping-done]");
    const deleteButton = event.target.closest("[data-shopping-delete]");
    const button = doneButton || deleteButton;

    if (!button) return;

    await deleteItem(button.dataset.itemId);
  }

  async function addItem(input) {
    if (!input.name?.trim()) return;

    const payload = await requestJson("/api/shopping", {
      method: "POST",
      body: JSON.stringify(input),
    });

    state.items = sortItems([...state.items, payload.item]);
    renderList();
  }

  async function deleteItem(id) {
    if (!id) return;

    await requestJson(`/api/shopping/${id}`, { method: "DELETE" });
    state.items = state.items.filter((item) => item.id !== id);
    renderList();
  }

  function renderAll() {
    renderCategories();
    renderQuickItems();
    renderList();
  }

  function renderCategories() {
    elements.category.innerHTML = state.categories
      .map((category) => `<option value="${escapeHtml(category)}">${escapeHtml(category)}</option>`)
      .join("");

    elements.categoryList.innerHTML = state.categories
      .map((category) => `<span class="shopping-category-chip">${escapeHtml(category)}</span>`)
      .join("");
  }

  function renderQuickItems() {
    elements.quickList.innerHTML = state.quickItems
      .map(
        (item) => `
          <button
            class="shopping-quick-item"
            type="button"
            data-quick-name="${escapeHtml(item.name)}"
            data-quick-category="${escapeHtml(item.category)}"
          >
            ${escapeHtml(item.name)}
          </button>
        `,
      )
      .join("");
  }

  function renderList() {
    const grouped = groupByCategory(sortItems(state.items));
    const categories = Object.keys(grouped);

    if (categories.length === 0) {
      elements.list.innerHTML = `
        <div class="kitchen-empty-state">
          <strong>Lista vacía</strong>
          <span>Agregá productos manualmente o con botones rápidos.</span>
        </div>
      `;
      return;
    }

    elements.list.innerHTML = categories
      .map(
        (category) => `
          <div class="shopping-list-group">
            <h4>${escapeHtml(category)}</h4>
            ${grouped[category].map(renderItem).join("")}
          </div>
        `,
      )
      .join("");
  }

  function renderItem(item) {
    return `
      <article class="shopping-list-item">
        <div>
          <strong>${escapeHtml(item.name)}</strong>
          <span>${escapeHtml(item.category)}</span>
        </div>
        <button class="shopping-done-button" type="button" data-shopping-done data-item-id="${escapeHtml(item.id)}">
          Listo
        </button>
        <button class="shopping-delete-button" type="button" data-shopping-delete data-item-id="${escapeHtml(item.id)}" aria-label="Borrar ${escapeHtml(item.name)}">
          Borrar
        </button>
      </article>
    `;
  }

  function groupByCategory(items) {
    return items.reduce((groups, item) => {
      groups[item.category] = groups[item.category] || [];
      groups[item.category].push(item);
      return groups;
    }, {});
  }

  function sortItems(items) {
    return [...items].sort((left, right) => {
      const categoryDiff = state.categories.indexOf(left.category) - state.categories.indexOf(right.category);
      if (categoryDiff !== 0) return categoryDiff;
      return left.createdAt.localeCompare(right.createdAt);
    });
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  return {
    async mount() {
      collectElements();
      bindEvents();
      await loadShoppingData();
    },
    unmount() {
      state.items = [];
      state.categories = [];
      state.quickItems = [];
    },
  };
}
