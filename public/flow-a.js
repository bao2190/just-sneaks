// Version A: browse first. See every shoe and its colorways, then open one
// to choose a colorway, a size and a quantity.
import { PRODUCTS, findProduct } from "./catalog.js";
import { addToBag, canAdd, formatPrice, onChange } from "./store.js";
import {
  colorwayFieldset,
  h,
  mountBag,
  quantityStepper,
  shoePicture,
  sizeFieldset,
  stockLeft,
} from "./ui.js";

const grid = document.querySelector("#product-grid");
const detail = document.querySelector("#detail-body");
const cardColorways = new Map(PRODUCTS.map((p) => [p.id, p.colorways[0].id]));

const state = {
  productId: null,
  colorwayId: null,
  size: null,
  quantity: 1,
  message: "",
};

function renderGrid() {
  grid.replaceChildren(
    ...PRODUCTS.map((product) => {
      const colorway = product.colorways.find(
        (c) => c.id === cardColorways.get(product.id),
      );
      return h(
        "li",
        { className: "product-card" },
        h("div", { className: "card-picture" }, shoePicture(product, colorway)),
        h("h3", { text: product.name }),
        h("p", {
          className: "muted",
          text: `${product.style} · ${formatPrice(product.price)} · ${colorway.name}`,
        }),
        h(
          "div",
          {
            className: "swatch-row",
            role: "group",
            "aria-label": `Colorways for ${product.name}`,
          },
          product.colorways.map((option) =>
            h(
              "button",
              {
                type: "button",
                className: "swatch-button",
                "aria-pressed": String(option.id === colorway.id),
                "aria-label": `Show ${product.name} in ${option.name}`,
                "data-focus-id": `${product.id}-${option.id}`,
                onclick: () => {
                  cardColorways.set(product.id, option.id);
                  renderGrid();
                  grid
                    .querySelector(
                      `[data-focus-id="${product.id}-${option.id}"]`,
                    )
                    ?.focus();
                },
              },
              h("span", {
                className: "swatch",
                style: `background: ${option.upper}`,
                "aria-hidden": "true",
              }),
            ),
          ),
        ),
        h("button", {
          type: "button",
          className: "button button-secondary card-action",
          text: `View sizes for ${product.name}`,
          onclick: () => openProduct(product.id, colorway.id),
        }),
      );
    }),
  );
}

function openProduct(productId, colorwayId) {
  Object.assign(state, {
    productId,
    colorwayId,
    size: null,
    quantity: 1,
    message: "",
  });
  renderDetail();
  const heading = document.querySelector("#detail-title");
  heading.textContent = findProduct(productId).name;
  heading.focus();
}

function renderDetail() {
  if (!state.productId) return;
  const product = findProduct(state.productId);
  const colorway = product.colorways.find((c) => c.id === state.colorwayId);
  const more = state.size ? canAdd(product.id, colorway.id, state.size) : 0;

  detail.replaceChildren(
    h(
      "div",
      { className: "detail-gallery" },
      h(
        "figure",
        { className: "gallery-item" },
        shoePicture(product, colorway, "side"),
        h("figcaption", { text: "Side view" }),
      ),
      h(
        "figure",
        { className: "gallery-item" },
        shoePicture(product, colorway, "detail"),
        h("figcaption", { text: "Close-up of the laces and upper" }),
      ),
      h(
        "figure",
        { className: "gallery-item gallery-pending" },
        h("p", { text: "Worn in a real setting" }),
        h("figcaption", {
          text: "Real photo coming. Drawings are placeholders.",
        }),
      ),
    ),
    h(
      "div",
      { className: "detail-form" },
      h("p", {
        className: "detail-price",
        text: `${formatPrice(product.price)} · ${product.style}`,
      }),
      h("p", { className: "muted", text: product.note }),
      colorwayFieldset({
        name: "detail-colorway",
        product,
        selected: colorway.id,
        onPick: (id) => {
          state.colorwayId = id;
          if (state.size && stockLeft(product.id, id, state.size) === 0)
            state.size = null;
          state.message = "";
          renderDetail();
          document.querySelector(`#detail-colorway-${id}`)?.focus();
        },
      }),
      sizeFieldset({
        name: "detail-size",
        legend: "Size (US men's)",
        selected: state.size,
        stockFor: (size) => stockLeft(product.id, colorway.id, size),
        onPick: (size) => {
          state.size = size;
          state.quantity = 1;
          state.message = "";
          renderDetail();
          document.querySelector(`#detail-size-${size}`)?.focus();
        },
      }),
      quantityStepper({
        id: "detail-quantity",
        max: more,
        value: state.quantity,
        onChange: (value) => {
          state.quantity = value;
        },
      }),
      h("p", {
        className: "muted stock-note",
        text: state.size
          ? `Demo stock: ${more} more can go in your bag in size ${state.size}.`
          : "Choose a size to see demo stock.",
      }),
      h("button", {
        type: "button",
        className: "button",
        text: "Add to bag",
        onclick: () => {
          const result = addToBag({
            productId: product.id,
            colorwayId: colorway.id,
            size: state.size,
            quantity: state.quantity,
          });
          state.message = result.message;
          if (result.ok) state.quantity = 1;
          renderDetail();
          document.querySelector("#add-button")?.focus();
        },
        id: "add-button",
      }),
      h("p", {
        id: "add-message",
        className: "form-message",
        role: "status",
        text: state.message,
      }),
    ),
  );
}

onChange(() => {
  if (state.productId) {
    const focused = document.activeElement?.id;
    renderDetail();
    if (focused && detail.querySelector(`#${CSS.escape(focused)}`)) {
      detail.querySelector(`#${CSS.escape(focused)}`).focus();
    }
  }
});

renderGrid();
mountBag();
