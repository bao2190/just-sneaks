// Version B: size first. Pick your size once, then see only shoes that are
// in stock in that size and add them straight from the grid.
import { PRODUCTS } from "./catalog.js";
import {
  addToBag,
  canAdd,
  formatPrice,
  getSavedSize,
  onChange,
  saveSize,
} from "./store.js";
import {
  colorwayFieldset,
  h,
  mountBag,
  shoePicture,
  sizeFieldset,
  stockLeft,
} from "./ui.js";

const picker = document.querySelector("#size-picker");
const grid = document.querySelector("#product-grid");
const summary = document.querySelector("#results-summary");

const remembered = getSavedSize();
const state = {
  size: remembered,
  remembered: Boolean(remembered),
  colorways: new Map(),
  messages: new Map(),
};

function inStockColorways(product) {
  return product.colorways.filter(
    (c) => stockLeft(product.id, c.id, state.size) > 0,
  );
}

function renderPicker() {
  picker.replaceChildren(
    sizeFieldset({
      name: "shop-size",
      legend: "Your size (US men's)",
      selected: state.size,
      onPick: (size) => {
        state.size = size;
        state.remembered = false;
        saveSize(size);
        state.messages.clear();
        renderGrid();
      },
    }),
  );
}

function renderGrid() {
  if (!state.size) {
    summary.textContent = "Pick your size to see what's in stock for you.";
    grid.replaceChildren();
    return;
  }
  const matches = PRODUCTS.filter(
    (product) => inStockColorways(product).length > 0,
  );
  summary.textContent =
    `${matches.length} of ${PRODUCTS.length} styles are in stock in size ${state.size}.` +
    (state.remembered
      ? " We remembered your size from last time; pick another anytime."
      : "");
  const focused = document.activeElement?.dataset?.focusId;
  grid.replaceChildren(
    ...matches.map((product) => {
      const available = inStockColorways(product);
      let chosen = state.colorways.get(product.id);
      if (!available.some((c) => c.id === chosen)) chosen = available[0].id;
      state.colorways.set(product.id, chosen);
      const colorway = product.colorways.find((c) => c.id === chosen);
      const more = canAdd(product.id, chosen, state.size);
      return h(
        "li",
        { className: "product-card" },
        h("div", { className: "card-picture" }, shoePicture(product, colorway)),
        h(
          "div",
          { className: "card-pictures-small" },
          shoePicture(product, colorway, "detail"),
          h("p", { className: "muted", text: "Close-up · real photos coming" }),
        ),
        h("h3", { text: product.name }),
        h("p", {
          className: "muted",
          text: `${product.style} · ${formatPrice(product.price)} · ${product.note}`,
        }),
        colorwayFieldset({
          name: `${product.id}-colorway`,
          product,
          selected: chosen,
          isSoldOut: (c) => stockLeft(product.id, c.id, state.size) === 0,
          onPick: (id) => {
            state.colorways.set(product.id, id);
            state.messages.delete(product.id);
            renderGrid();
            document.querySelector(`#${product.id}-colorway-${id}`)?.focus();
          },
        }),
        h("p", {
          className: "muted stock-note",
          text: `Demo stock: ${more} more can go in your bag in size ${state.size}.`,
        }),
        h("button", {
          type: "button",
          className: "button card-action",
          "data-focus-id": `${product.id}-add`,
          text: `Add ${product.name} in size ${state.size}`,
          onclick: () => {
            const result = addToBag({
              productId: product.id,
              colorwayId: chosen,
              size: state.size,
              quantity: 1,
            });
            state.messages.set(product.id, result.message);
            renderGrid();
          },
        }),
        h("p", {
          className: "form-message",
          role: "status",
          text: state.messages.get(product.id) ?? "",
        }),
      );
    }),
  );
  if (focused)
    grid.querySelector(`[data-focus-id="${CSS.escape(focused)}"]`)?.focus();
}

onChange(() => {
  if (state.size && !getSavedSize()) {
    // "Reset demo data" also forgets the remembered size.
    state.size = null;
    state.remembered = false;
    renderPicker();
  }
  renderGrid();
});
renderPicker();
renderGrid();
mountBag();
