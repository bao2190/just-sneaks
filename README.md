# Just Sneaks

> **Status:** `RESEARCH-001` in progress. The store is not built yet. Decisions are recorded in [SPEC.md](SPEC.md) and a short learning record is in [LEARNING.md](LEARNING.md).

**Just Sneaks** is an online sneaker boutique, built as a demo with plain HTML, CSS and JavaScript and published on GitHub Pages. It reuses the framework from [The Forever Tee](https://github.com/bao2190/IS117-Brand-Studio): research → plan → build → improve, one decision at a time, with checks at every step.

The store will need:

- **Size selection** for each sneaker
- **Inventory validation**, so a shopper can't add more pairs of a size than are in stock (demo stock data)
- **A dynamic cart** that updates quantities and totals as you shop

There are no real orders or payments.

## Run it

Use Node.js 22.16+ (or 24+).

```sh
npm ci
npm run dev
```

Open the address it prints (normally `http://127.0.0.1:5173`). Saved changes under `public/` refresh the browser. Press **Ctrl+C** to stop the server.

## Check it

```sh
npm run check
```

This runs formatting, HTML/CSS/JavaScript lint, server tests, and real-browser Playwright tests with axe accessibility checks. If Chromium is missing, run `npm run setup:browser` first. Passing checks find defects; they don't prove that shoppers will want the store.

## Publish

Pushes to `main` run **Check and publish**. To publish, choose **Settings → Pages → Source → GitHub Actions** once, then run the workflow on `main`.

## Credits

The server, checks and workflow come from the IS117 Brand Studio template (see [LICENSE](LICENSE)).
