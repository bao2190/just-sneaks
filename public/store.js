// Stock, bag and demo orders. Everything is saved only in this browser.
// No names, emails, addresses or payment details are ever collected.
import { SIZES, findColorway, findProduct } from "./catalog.js";

const KEYS = {
  bag: "just-sneaks-bag",
  sold: "just-sneaks-sold",
  orders: "just-sneaks-orders",
  size: "just-sneaks-size",
};

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export const formatPrice = (amount) => money.format(amount);

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

const listeners = new Set();

export function onChange(listener) {
  listeners.add(listener);
}

function notify() {
  for (const listener of listeners) listener();
}

export const lineKey = (productId, colorwayId, size) =>
  `${productId}|${colorwayId}|${size}`;

const keyOf = (line) => lineKey(line.productId, line.colorwayId, line.size);

function baseStock(productId, colorwayId, size) {
  const colorway = findColorway(productId, colorwayId);
  const index = SIZES.indexOf(size);
  return colorway && index >= 0 ? colorway.stock[index] : 0;
}

function soldCounts() {
  const sold = read(KEYS.sold, {});
  return sold && typeof sold === "object" ? sold : {};
}

/** Pairs left in stock (demo stock minus demo orders). */
export function inStock(productId, colorwayId, size) {
  const sold = Number(soldCounts()[lineKey(productId, colorwayId, size)]) || 0;
  return Math.max(0, baseStock(productId, colorwayId, size) - sold);
}

function isValidLine(line) {
  return (
    line &&
    findColorway(line.productId, line.colorwayId) &&
    SIZES.includes(line.size) &&
    Number.isInteger(line.quantity) &&
    line.quantity > 0
  );
}

export function getBag() {
  const bag = read(KEYS.bag, []);
  return Array.isArray(bag) ? bag.filter(isValidLine) : [];
}

export function inBag(productId, colorwayId, size) {
  const key = lineKey(productId, colorwayId, size);
  return getBag().find((line) => keyOf(line) === key)?.quantity ?? 0;
}

/** How many more pairs of this colorway and size can go in the bag. */
export function canAdd(productId, colorwayId, size) {
  return Math.max(
    0,
    inStock(productId, colorwayId, size) - inBag(productId, colorwayId, size),
  );
}

export function bagCount() {
  return getBag().reduce((sum, line) => sum + line.quantity, 0);
}

export function bagTotal() {
  return getBag().reduce(
    (sum, line) => sum + findProduct(line.productId).price * line.quantity,
    0,
  );
}

export function describeLine(line) {
  const product = findProduct(line.productId);
  const colorway = findColorway(line.productId, line.colorwayId);
  return {
    product,
    colorway,
    label: `${product.name}, ${colorway.name}, size ${line.size}`,
  };
}

export function addToBag({ productId, colorwayId, size, quantity }) {
  const product = findProduct(productId);
  const colorway = findColorway(productId, colorwayId);
  if (!product || !colorway) {
    return { ok: false, message: "Choose a colorway first." };
  }
  if (!SIZES.includes(size)) {
    return { ok: false, message: "Choose a size first." };
  }
  const amount = Number(quantity);
  if (!Number.isInteger(amount) || amount < 1) {
    return { ok: false, message: "Enter a quantity of 1 or more." };
  }
  const stock = inStock(productId, colorwayId, size);
  const already = inBag(productId, colorwayId, size);
  if (stock === 0) {
    return {
      ok: false,
      message: `${product.name} in ${colorway.name} is sold out in size ${size}.`,
    };
  }
  if (already + amount > stock) {
    const left = stock - already;
    return {
      ok: false,
      message:
        left > 0
          ? `Only ${stock} in stock in size ${size}. You can add ${left} more.`
          : `All ${stock} in stock in size ${size} are already in your bag.`,
    };
  }
  const bag = getBag();
  const key = lineKey(productId, colorwayId, size);
  const line = bag.find((item) => keyOf(item) === key);
  if (line) line.quantity += amount;
  else bag.push({ productId, colorwayId, size, quantity: amount });
  write(KEYS.bag, bag);
  notify();
  const pairs = amount === 1 ? "1 pair" : `${amount} pairs`;
  return {
    ok: true,
    message: `Added ${pairs} of ${product.name}, ${colorway.name}, size ${size}.`,
  };
}

export function setLineQuantity(key, quantity) {
  const bag = getBag();
  const line = bag.find((item) => keyOf(item) === key);
  if (!line)
    return { ok: false, message: "That item is no longer in your bag." };
  const stock = inStock(line.productId, line.colorwayId, line.size);
  const { label } = describeLine(line);
  if (quantity > stock) {
    return { ok: false, message: `Only ${stock} in stock for ${label}.` };
  }
  if (quantity < 1) return removeLine(key);
  line.quantity = quantity;
  write(KEYS.bag, bag);
  notify();
  return { ok: true, message: `${label}: quantity ${quantity}.` };
}

export function removeLine(key) {
  const bag = getBag();
  const line = bag.find((item) => keyOf(item) === key);
  if (!line)
    return { ok: false, message: "That item is no longer in your bag." };
  const { label } = describeLine(line);
  write(
    KEYS.bag,
    bag.filter((item) => keyOf(item) !== key),
  );
  notify();
  return { ok: true, message: `Removed ${label}.` };
}

function makeReference(date) {
  const day = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("");
  const number = String(Math.floor(1000 + Math.random() * 9000));
  return `JS-${day}-${number}`;
}

export function placeOrder() {
  const bag = getBag();
  if (bag.length === 0) {
    return { ok: false, message: "Your bag is empty. Add a pair first." };
  }
  for (const line of bag) {
    const stock = inStock(line.productId, line.colorwayId, line.size);
    if (line.quantity > stock) {
      const { label } = describeLine(line);
      return {
        ok: false,
        message: `Only ${stock} left for ${label}. Update your bag, then try again.`,
      };
    }
  }
  const now = new Date();
  const order = {
    reference: makeReference(now),
    placedAt: now.toISOString(),
    items: bag.map((line) => {
      const { product, colorway } = describeLine(line);
      return {
        name: product.name,
        colorway: colorway.name,
        size: line.size,
        quantity: line.quantity,
        price: product.price,
      };
    }),
    total: bagTotal(),
  };
  const sold = soldCounts();
  for (const line of bag) {
    const key = keyOf(line);
    sold[key] = (Number(sold[key]) || 0) + line.quantity;
  }
  const saved =
    write(KEYS.sold, sold) &&
    write(KEYS.orders, [order, ...getOrders()]) &&
    write(KEYS.bag, []);
  notify();
  return { ok: true, order, saved };
}

export function getOrders() {
  const orders = read(KEYS.orders, []);
  return Array.isArray(orders)
    ? orders.filter((order) => order && typeof order.reference === "string")
    : [];
}

/** The shopper's size, remembered in this browser only (Version B). */
export function getSavedSize() {
  const size = read(KEYS.size, null);
  return SIZES.includes(size) ? size : null;
}

export function saveSize(size) {
  if (SIZES.includes(size)) write(KEYS.size, size);
}

export function resetDemo() {
  try {
    for (const key of Object.values(KEYS)) localStorage.removeItem(key);
  } catch {
    // Storage is unavailable; nothing was saved.
  }
  notify();
}
