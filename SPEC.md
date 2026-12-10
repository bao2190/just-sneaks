# Just Sneaks decisions

The durable record of agreed decisions and actual evidence. `Not chosen yet` is a valid status. Audience cards are hypotheses unless supported by real research. [LEARNING.md](LEARNING.md) holds the short record of my explanations and the help I received.

## Current stage

- Stage: Improve — Version B chosen for launch; the change from the tester's feedback is built.
- Current feature: `IMPROVE-001`: Version B remembers the shopper's size.
- Next small decision: the classmate repeats the task in Version B with the change, and the owner records how it went.

## Product boundary

A demo online sneaker boutique. It needs size selection, inventory validation and a dynamic cart. Stock, prices and orders are demo data: no real orders, payments or accounts. Don't add unsupported claims about authenticity, materials, fit, shipping, scarcity, reviews or sales.

## RESEARCH-001 — research round

| Item                                            | Agreement or evidence                                                                                                                                                                                                                                                                                                                                                |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Three sites                                     | Nike men's shoes, Converse men's shoes, Adidas men's shoes (links on `public/research.html`). Links checked 2026-12-10: Nike and Converse load; Adidas was blank in the AI's automated browser and should be checked by hand                                                                                                                                         |
| One observation per site                        | Checked 2026-12-10 (learner's own observations): **Nike** — shoe alone on a white background, even on hover. **Converse** — white background, hover shows a close-up, likely to highlight quality. **Adidas** — hover shows the shoe in context: with an outfit or pants, or in a real-world location                                                                |
| Two positions                                   | AI framed the options from the learner's notes: (A) product alone, Nike-style; (B) close-ups that show quality plus the shoe worn in real settings, combining Converse and Adidas. **Learner chose B:** a lesser-known store "can't really afford" the minimalist approach, so it should show quality up close and how versatile the shoes are in different settings |
| Two shoppers → chosen audience                  | Learner's range: ages 16–55. Shopper 1: younger people looking for active shoes. Shopper 2: older adults looking for lifestyle shoes. Primary shopper: not chosen yet                                                                                                                                                                                                |
| Self-review: finding → choice, assumption, test | **Finding → choice (learner):** Nike shows each shoe's other colorways right on the browsing page, which helps shoppers who are just scrolling get a general idea of what they want. Just Sneaks will copy this, along with the Converse close-ups and Adidas in-context shots. Assumption: not recorded yet. Test: not recorded yet                                 |

## Evidence

| Spec ID      | Files           | Issue / PR      | Actual checks and observations |
| ------------ | --------------- | --------------- | ------------------------------ |
| RESEARCH-001 | Not changed yet | Not created yet | Not run yet                    |

## PLAN-001 — plan (AI draft; owner approved 2026-12-10)

| Item                                | Agreement or evidence                                                                                                                                                                                                                                  |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Customer                            | The lifestyle buyer from RESEARCH-001, mid-30s to early 40s, shopping for shoes to walk in or go out in                                                                                                                                                |
| Owner's reason for this customer    | "the older lifestyle buyer are more likely to have established purchasing power and value quality, comfort, and versatility over trends, which better aligns with the identity I want to establish as a premium sneaker boutique"                      |
| Goal and finish                     | Find a shoe, colorway and size that's in stock, then place a demo order. Done = an order reference (like `JS-20261210-4821`) with items, sizes and total that is still there after a reload                                                            |
| Two ways (owner chose to keep both) | **A, browse first** (`index.html`): grid with colorways on each card, then a detail panel for colorway, size and quantity. **B, size first** (`b.html`): pick a size once, see only shoes in stock in that size, add from each card                    |
| Tools                               | Plain HTML, CSS and JavaScript modules; one demo catalog file; the browser's localStorage. No framework, database or payment service                                                                                                                   |
| Kept small                          | In: six demo shoes, stock per colorway and size, size required, stock limits, live bag, demo order and history. Out: real photos, payment, accounts, shipping, search, reviews                                                                         |
| Honest persuasion                   | Only the demo stock numbers; no countdowns, "selling fast" labels or invented reviews. Drawings are labeled as placeholders until real, licensed photos are added                                                                                      |
| User stories (owner approved)       | 1 colorways on the grid; 2 an in-stock size is required; 3 can't add more than is in stock; 4 the bag and total update live and survive reload; 5 a demo order with a reference survives reload and lowers stock. Steps and results are on `plan.html` |
| Keyboard, phone, privacy            | Stories 2–5 work with the keyboard; no sideways scroll at 375px and 44px tap targets; no name, email, address or payment is collected; "Reset demo data" clears the browser storage                                                                    |
| Measure (owner approved)            | Share of visitors who choose a size and add to bag, A vs B, with Fathom Analytics custom events. Planned only; not installed                                                                                                                           |
| Catalog (owner approved)            | Daily Walker, City Low, Court Classic, Night Out (lifestyle); Weekend Runner, Trail Light (active); $85–$130; 2–3 colorways each; made-up stock                                                                                                        |

## BUILD-001 — two versions

| Item                               | Agreement or evidence                                                                                                                                                                                                                                                |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Files                              | `public/catalog.js`, `store.js`, `ui.js`, `flow-a.js`, `flow-b.js`, `index.html` (A), `b.html` (B), `plan.html`, `styles.css`; tests in `tests/browser/store.spec.js` and `site.spec.js`                                                                             |
| Inventory validation               | Sold-out sizes and colorways can't be chosen; adding more than is left shows "Only N in stock in size X"; bag + stops at the stock limit; placing an order re-checks stock                                                                                           |
| Dynamic cart                       | Bag count, line totals and total update on every change; − / + and Remove on each line; the bag is saved in this browser                                                                                                                                             |
| Reload check                       | A demo order's reference, items and total stay in "Your demo orders" after a reload, and that size's stock goes down                                                                                                                                                 |
| Real tester (A and B, no coaching) | Owner's report: a classmate did the same task in both versions with no hitches, and found Version B more practical because it shows only what is available in their size, so they don't find a shoe and colorway they like only to learn it's sold out in their size |
| Version to launch and why          | Not chosen yet — owner's decision after the test                                                                                                                                                                                                                     |

## IMPROVE-001 — remember the size

| Item                                        | Agreement or evidence                                                                                                                                                                                                                |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Feedback                                    | The tester preferred seeing only what is available in their size (see BUILD-001)                                                                                                                                                     |
| Change (owner chose it from AI suggestions) | Version B saves the chosen size in this browser and uses it on the next visit, with the note "We remembered your size from last time; pick another anytime." "Reset demo data" forgets it. Only the size is stored, nothing personal |
| Check                                       | New browser test: pick size 10, reload, size 10 is still chosen; reset clears it. AI, 2026-12-10: passed in a real browser, and the full task (size 10, add, quantity 2, order, reload) still worked                                 |
| Tester repeats the task                     | Not done yet                                                                                                                                                                                                                         |

## Images

Placeholder photos from online are acceptable for now (learner, 2026-12-10). Use openly licensed photos with credit, avoid brand logos, and replace them with real photos later.

## Later

The tester repeats the task with the change. Real, licensed photos (close-ups and worn in real settings). Possibly make Version B the home page.
