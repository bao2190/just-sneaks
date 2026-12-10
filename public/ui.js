// Shared page pieces: shoe pictures, pickers, and the live bag.
import { SIZES, findProduct } from "./catalog.js";
import {
  bagCount,
  bagTotal,
  canAdd,
  describeLine,
  formatPrice,
  getBag,
  getOrders,
  inStock,
  lineKey,
  onChange,
  placeOrder,
  removeLine,
  resetDemo,
  setLineQuantity,
} from "./store.js";

export function h(tag, attributes = {}, ...children) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (value === false || value == null) continue;
    if (name === "className") element.className = value;
    else if (name === "text") element.textContent = value;
    else if (name.startsWith("on")) {
      element.addEventListener(name.slice(2).toLowerCase(), value);
    } else element.setAttribute(name, value === true ? "" : value);
  }
  for (const child of children.flat()) {
    if (child == null || child === false) continue;
    element.append(
      typeof child === "string" ? document.createTextNode(child) : child,
    );
  }
  return element;
}

const SVG = "http://www.w3.org/2000/svg";

function svgEl(tag, attributes) {
  const element = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(attributes)) {
    element.setAttribute(name, value);
  }
  return element;
}

/**
 * A drawn, unbranded placeholder until real photos arrive.
 * view "side" shows the whole shoe; "detail" is a close-up of the laces and upper.
 */
export function shoePicture(product, colorway, view = "side") {
  const label =
    view === "detail"
      ? `Close-up drawing of the ${product.name} in ${colorway.name}: laces and upper`
      : `Drawing of the ${product.name} in ${colorway.name}`;
  const svg = svgEl("svg", {
    viewBox: view === "detail" ? "200 90 260 150" : "40 90 580 220",
    role: "img",
    "aria-label": label,
    class: `shoe-picture shoe-picture-${view}`,
    focusable: "false",
  });
  const stroke = {
    stroke: "#1d1d1b",
    "stroke-width": "5",
    "stroke-linejoin": "round",
  };
  svg.append(
    svgEl("path", {
      d: "M70 250 Q60 200 110 190 L230 170 Q270 120 330 110 L360 108 Q380 150 430 165 L540 195 Q600 210 590 255 Z",
      fill: colorway.upper,
      ...stroke,
    }),
    svgEl("path", {
      d: "M120 235 Q260 215 420 200 L560 215",
      fill: "none",
      stroke: colorway.trim,
      "stroke-width": "12",
      "stroke-linecap": "round",
    }),
    svgEl("path", {
      d: "M60 255 H595 Q600 285 570 290 H90 Q55 290 60 255 Z",
      fill: colorway.sole,
      ...stroke,
    }),
    svgEl("path", {
      d: "M250 160 L280 200 M285 140 L315 185 M320 120 L350 170",
      stroke: colorway.trim,
      "stroke-width": "7",
      "stroke-linecap": "round",
    }),
  );
  return svg;
}

/** Radio buttons for sizes. Sold-out sizes can't be chosen. */
export function sizeFieldset({ name, legend, selected, stockFor, onPick }) {
  const options = SIZES.map((size) => {
    const left = stockFor ? stockFor(size) : null;
    const soldOut = left === 0;
    const id = `${name}-${size}`;
    const detail = left == null ? "" : soldOut ? "sold out" : `${left} left`;
    return h(
      "div",
      { className: "size-option" },
      h("input", {
        type: "radio",
        name,
        id,
        value: size,
        checked: selected === size,
        disabled: soldOut,
        onchange: () => onPick(size),
      }),
      h(
        "label",
        { for: id, className: "size-label" },
        h(
          "span",
          {},
          h("span", { className: "size-number", text: size }),
          detail
            ? h("span", { className: "size-detail", text: `, ${detail}` })
            : null,
        ),
      ),
    );
  });
  return h(
    "fieldset",
    { className: "picker" },
    h("legend", { text: legend }),
    h("div", { className: "size-grid" }, options),
  );
}

export function colorwayFieldset({
  name,
  product,
  selected,
  isSoldOut,
  onPick,
}) {
  return h(
    "fieldset",
    { className: "picker" },
    h("legend", { text: "Colorway" }),
    h(
      "div",
      { className: "colorway-row" },
      product.colorways.map((colorway) => {
        const id = `${name}-${colorway.id}`;
        const soldOut = isSoldOut ? isSoldOut(colorway) : false;
        return h(
          "div",
          { className: "colorway-option" },
          h("input", {
            type: "radio",
            name,
            id,
            value: colorway.id,
            checked: selected === colorway.id,
            disabled: soldOut,
            onchange: () => onPick(colorway.id),
          }),
          h(
            "label",
            { for: id, className: "colorway-label" },
            h("span", {
              className: "swatch",
              style: `background: ${colorway.upper}`,
              "aria-hidden": "true",
            }),
            soldOut ? `${colorway.name}, sold out` : colorway.name,
          ),
        );
      }),
    ),
  );
}

export function stockLeft(productId, colorwayId, size) {
  return inStock(productId, colorwayId, size);
}

function sizeLabelFor(line) {
  return describeLine(line).label;
}

/** The live bag: counts, lines, totals, demo checkout and order history. */
export function mountBag() {
  const count = document.querySelector("#bag-count");
  const list = document.querySelector("#bag-list");
  const total = document.querySelector("#bag-total");
  const status = document.querySelector("#bag-status");
  const checkout = document.querySelector("#place-order");
  const history = document.querySelector("#order-history");
  const reset = document.querySelector("#reset-demo");

  const say = (message) => {
    status.textContent = message;
  };

  function renderLines() {
    const focusId = document.activeElement?.dataset?.focusId;
    const bag = getBag();
    list.replaceChildren();
    if (bag.length === 0) {
      list.append(
        h("li", { className: "bag-empty", text: "Your bag is empty." }),
      );
    }
    for (const line of bag) {
      const key = lineKey(line.productId, line.colorwayId, line.size);
      const { product, colorway } = describeLine(line);
      const label = sizeLabelFor(line);
      const more = canAdd(line.productId, line.colorwayId, line.size);
      list.append(
        h(
          "li",
          { className: "bag-line" },
          h(
            "div",
            { className: "bag-line-info" },
            h("p", { className: "bag-line-name", text: product.name }),
            h("p", {
              className: "muted",
              text: `${colorway.name} · Size ${line.size} · ${formatPrice(product.price)} each`,
            }),
            more === 0
              ? h("p", {
                  className: "bag-line-note",
                  text: "That's all we have in stock.",
                })
              : null,
          ),
          h(
            "div",
            { className: "bag-line-controls" },
            h("button", {
              type: "button",
              className: "stepper-button",
              "aria-label": `Decrease quantity of ${label}`,
              "data-focus-id": `${key}-minus`,
              disabled: line.quantity <= 1,
              text: "−",
              onclick: () =>
                say(setLineQuantity(key, line.quantity - 1).message),
            }),
            h(
              "span",
              { className: "bag-line-quantity" },
              h("span", { className: "visually-hidden", text: "Quantity " }),
              String(line.quantity),
            ),
            h("button", {
              type: "button",
              className: "stepper-button",
              "aria-label": `Increase quantity of ${label}`,
              "data-focus-id": `${key}-plus`,
              disabled: more === 0,
              text: "+",
              onclick: () =>
                say(setLineQuantity(key, line.quantity + 1).message),
            }),
            h("span", {
              className: "bag-line-subtotal",
              text: formatPrice(product.price * line.quantity),
            }),
            h("button", {
              type: "button",
              className: "text-button",
              "aria-label": `Remove ${label}`,
              "data-focus-id": `${key}-remove`,
              text: "Remove",
              onclick: () => say(removeLine(key).message),
            }),
          ),
        ),
      );
    }
    if (focusId) {
      const target = list.querySelector(
        `[data-focus-id="${CSS.escape(focusId)}"]`,
      );
      if (target && !target.disabled) target.focus();
      else if (target) {
        target.parentElement.querySelector("button:not(:disabled)")?.focus();
      } else checkout.focus();
    }
  }

  function renderHistory() {
    const orders = getOrders();
    history.replaceChildren();
    if (orders.length === 0) {
      history.append(
        h("li", { className: "muted", text: "No demo orders yet." }),
      );
      return;
    }
    for (const order of orders) {
      const date = new Date(order.placedAt);
      const pairs = order.items.reduce((sum, item) => sum + item.quantity, 0);
      history.append(
        h(
          "li",
          { className: "order" },
          h(
            "p",
            { className: "order-summary" },
            h("strong", { text: order.reference }),
            ` · ${pairs} ${pairs === 1 ? "pair" : "pairs"} · ${formatPrice(order.total)}`,
            Number.isNaN(date.getTime())
              ? ""
              : ` · ${date.toLocaleDateString("en-US")}`,
          ),
          h(
            "ul",
            { className: "order-items" },
            order.items.map((item) =>
              h("li", {
                text: `${item.quantity} × ${item.name}, ${item.colorway}, size ${item.size}`,
              }),
            ),
          ),
        ),
      );
    }
  }

  function render() {
    count.textContent = String(bagCount());
    total.textContent = formatPrice(bagTotal());
    checkout.disabled = getBag().length === 0;
    renderLines();
    renderHistory();
  }

  checkout.addEventListener("click", () => {
    const result = placeOrder();
    if (!result.ok) {
      say(result.message);
      return;
    }
    const { order } = result;
    say(
      `Demo order placed. Reference ${order.reference}, total ${formatPrice(order.total)}.` +
        (result.saved
          ? " It's saved in this browser."
          : " This browser couldn't save it."),
    );
    history.closest("section")?.querySelector("h3")?.focus();
  });

  reset.addEventListener("click", () => {
    resetDemo();
    say("Demo bag, stock and order history reset.");
  });

  onChange(render);
  render();
}

/** A − / + quantity field that respects how many more can be added. */
export function quantityStepper({ id, max, value, onChange: changed }) {
  const limit = Math.max(1, max);
  const input = h("input", {
    id,
    className: "text-input",
    type: "number",
    inputmode: "numeric",
    min: "1",
    max: String(limit),
    value: String(Math.min(value, limit)),
  });
  const minus = h("button", {
    type: "button",
    className: "stepper-button",
    "aria-label": "Decrease quantity",
    text: "−",
  });
  const plus = h("button", {
    type: "button",
    className: "stepper-button",
    "aria-label": "Increase quantity",
    text: "+",
  });
  const sync = () => {
    const current = Number(input.value) || 1;
    minus.disabled = current <= 1;
    plus.disabled = current >= limit;
    changed(current);
  };
  minus.addEventListener("click", () => {
    input.value = String(Math.max(1, (Number(input.value) || 1) - 1));
    sync();
  });
  plus.addEventListener("click", () => {
    input.value = String(Math.min(limit, (Number(input.value) || 1) + 1));
    sync();
  });
  input.addEventListener("input", sync);
  queueMicrotask(sync);
  return h(
    "div",
    { className: "quantity-stepper" },
    h("label", { for: id, className: "quantity-label", text: "Quantity" }),
    h("div", { className: "stepper-row" }, minus, input, plus),
  );
}

export { findProduct, formatPrice };
