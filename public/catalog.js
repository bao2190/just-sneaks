// Demo catalog for Just Sneaks. Every product, price and stock number here is
// invented demo data: no real brands, materials or performance claims.

export const SIZES = ["7", "8", "9", "10", "11", "12", "13"];

// Stock lists line up with SIZES: [7, 8, 9, 10, 11, 12, 13].
export const PRODUCTS = [
  {
    id: "daily-walker",
    name: "Daily Walker",
    style: "Lifestyle",
    price: 95,
    note: "An everyday low-top for walks and errands.",
    colorways: [
      {
        id: "bone",
        name: "Bone",
        upper: "#ece4d2",
        trim: "#8a7b60",
        sole: "#faf7ef",
        stock: [3, 0, 4, 2, 1, 5, 0],
      },
      {
        id: "charcoal",
        name: "Charcoal",
        upper: "#4a4a48",
        trim: "#1d1d1b",
        sole: "#e9e6de",
        stock: [2, 3, 0, 4, 2, 1, 1],
      },
      {
        id: "navy",
        name: "Navy",
        upper: "#25365c",
        trim: "#c9a86a",
        sole: "#f2efe7",
        stock: [0, 2, 3, 3, 0, 2, 1],
      },
    ],
  },
  {
    id: "city-low",
    name: "City Low",
    style: "Lifestyle",
    price: 110,
    note: "A clean low-top that goes from work to dinner.",
    colorways: [
      {
        id: "white",
        name: "White",
        upper: "#fbfbf8",
        trim: "#b9b5aa",
        sole: "#e7e3d8",
        stock: [4, 4, 5, 3, 2, 0, 1],
      },
      {
        id: "black",
        name: "Black",
        upper: "#232322",
        trim: "#6b6a66",
        sole: "#232322",
        stock: [1, 2, 2, 0, 3, 2, 0],
      },
      {
        id: "tan",
        name: "Tan",
        upper: "#c49a6c",
        trim: "#7a5733",
        sole: "#f3ecdc",
        stock: [0, 1, 2, 2, 1, 0, 0],
      },
    ],
  },
  {
    id: "weekend-runner",
    name: "Weekend Runner",
    style: "Active",
    price: 120,
    note: "A light, sporty pair for active weekends.",
    colorways: [
      {
        id: "grey",
        name: "Grey",
        upper: "#9b9d9f",
        trim: "#3c3f42",
        sole: "#f4f4f2",
        stock: [2, 3, 3, 4, 2, 1, 0],
      },
      {
        id: "ocean",
        name: "Ocean",
        upper: "#2f6f8f",
        trim: "#f0b44c",
        sole: "#f4f4f2",
        stock: [1, 0, 2, 2, 3, 1, 1],
      },
    ],
  },
  {
    id: "court-classic",
    name: "Court Classic",
    style: "Lifestyle",
    price: 85,
    note: "A simple court-style sneaker that pairs with most outfits.",
    colorways: [
      {
        id: "white",
        name: "White",
        upper: "#fbfbf8",
        trim: "#2e6b4a",
        sole: "#fbfbf8",
        stock: [5, 4, 4, 3, 3, 2, 1],
      },
      {
        id: "green",
        name: "Green",
        upper: "#2e6b4a",
        trim: "#fbfbf8",
        sole: "#f1ede2",
        stock: [0, 0, 1, 2, 1, 0, 0],
      },
    ],
  },
  {
    id: "trail-light",
    name: "Trail Light",
    style: "Active",
    price: 130,
    note: "A grippy-looking pair for park paths and day trips.",
    colorways: [
      {
        id: "olive",
        name: "Olive",
        upper: "#5f6b3c",
        trim: "#2b2f1d",
        sole: "#8c6b4a",
        stock: [1, 2, 2, 1, 0, 0, 0],
      },
      {
        id: "clay",
        name: "Clay",
        upper: "#b5654a",
        trim: "#3b2a22",
        sole: "#e8dccb",
        stock: [0, 1, 1, 2, 1, 1, 0],
      },
    ],
  },
  {
    id: "night-out",
    name: "Night Out",
    style: "Lifestyle",
    price: 125,
    note: "A sleek pair for evenings and going out.",
    colorways: [
      {
        id: "black",
        name: "Black",
        upper: "#1f1f1f",
        trim: "#8f8f8c",
        sole: "#1f1f1f",
        stock: [2, 3, 4, 4, 3, 2, 1],
      },
      {
        id: "burgundy",
        name: "Burgundy",
        upper: "#6b2232",
        trim: "#e3c9a8",
        sole: "#f1ece2",
        stock: [1, 1, 0, 2, 2, 1, 0],
      },
    ],
  },
];

export function findProduct(productId) {
  return PRODUCTS.find((product) => product.id === productId) ?? null;
}

export function findColorway(productId, colorwayId) {
  return (
    findProduct(productId)?.colorways.find(
      (colorway) => colorway.id === colorwayId,
    ) ?? null
  );
}
