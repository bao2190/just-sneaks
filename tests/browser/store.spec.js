import { test, expect } from "@playwright/test";

const bagCount = (page) => page.locator("#bag-count");
const sizeRadio = (page, size) =>
  page.getByRole("radio", { name: new RegExp(`^${size}(,|$)`) });

async function openDailyWalker(page) {
  await page.goto("/");
  await page
    .getByRole("button", { name: "View sizes for Daily Walker" })
    .click();
  await expect(page.locator("#detail-title")).toHaveText("Daily Walker");
}

test("story 1: colorways change on the grid without leaving it", async ({
  page,
}) => {
  await page.goto("/");
  const card = page
    .locator(".product-card")
    .filter({ hasText: "Daily Walker" });
  await expect(card.getByText(/· Bone$/)).toBeVisible();
  await card.getByRole("button", { name: "Show Daily Walker in Navy" }).click();
  await expect(card.getByText(/· Navy$/)).toBeVisible();
  await expect(
    card.getByRole("button", { name: "Show Daily Walker in Navy" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/\/$/);
});

test("story 2: a size is required and sold-out sizes can't be chosen", async ({
  page,
}) => {
  await openDailyWalker(page);
  await page.getByRole("button", { name: "Add to bag" }).click();
  await expect(page.locator("#add-message")).toHaveText("Choose a size first.");
  await expect(bagCount(page)).toHaveText("0");

  await expect(sizeRadio(page, 8)).toBeDisabled();
  await expect(page.locator('label[for="detail-size-8"]')).toContainText(
    "sold out",
  );

  await page.locator('label[for="detail-size-9"]').click();
  await page.getByRole("button", { name: "Add to bag" }).click();
  await expect(page.locator("#add-message")).toContainText("Added 1 pair");
  await expect(bagCount(page)).toHaveText("1");
});

test("story 3: you can't add more pairs than are in stock", async ({
  page,
}) => {
  await openDailyWalker(page);
  await page.locator('label[for="detail-size-10"]').click(); // Bone, size 10: 2 in stock
  await page.getByLabel("Quantity", { exact: true }).fill("3");
  await page.getByRole("button", { name: "Add to bag" }).click();
  await expect(page.locator("#add-message")).toContainText(
    "Only 2 in stock in size 10",
  );
  await expect(bagCount(page)).toHaveText("0");

  await page.getByLabel("Quantity", { exact: true }).fill("2");
  await page.getByRole("button", { name: "Add to bag" }).click();
  await expect(bagCount(page)).toHaveText("2");
  await expect(
    page.getByRole("button", {
      name: "Increase quantity of Daily Walker, Bone, size 10",
    }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Add to bag" }).click();
  await expect(page.locator("#add-message")).toContainText(
    "already in your bag",
  );
});

test("story 4: the bag and its total update live and survive a reload", async ({
  page,
}) => {
  await openDailyWalker(page);
  await page.locator('label[for="detail-size-9"]').click();
  await page.getByRole("button", { name: "Add to bag" }).click();
  const line = "Daily Walker, Bone, size 9";
  await expect(page.locator("#bag-total")).toHaveText("$95");
  await page
    .getByRole("button", { name: `Increase quantity of ${line}` })
    .click();
  await expect(page.locator("#bag-total")).toHaveText("$190");
  await expect(bagCount(page)).toHaveText("2");
  await page.reload();
  await expect(page.locator("#bag-total")).toHaveText("$190");
  await page
    .getByRole("button", { name: `Decrease quantity of ${line}` })
    .click();
  await expect(page.locator("#bag-total")).toHaveText("$95");
  await page.getByRole("button", { name: `Remove ${line}` }).click();
  await expect(page.locator("#bag-list")).toContainText("Your bag is empty.");
  await expect(bagCount(page)).toHaveText("0");
});

test("story 5: a demo order has a reference, survives a reload and lowers stock", async ({
  page,
}) => {
  await openDailyWalker(page);
  await page.locator('label[for="detail-size-11"]').click(); // Bone, size 11: 1 in stock
  await page.getByRole("button", { name: "Add to bag" }).click();
  await page.getByRole("button", { name: "Place demo order" }).click();
  const status = page.locator("#bag-status");
  await expect(status).toContainText(/Reference JS-\d{8}-\d{4}, total \$95/);
  const reference = (await status.textContent()).match(/JS-\d{8}-\d{4}/)[0];

  await page.reload();
  const history = page.locator("#order-history");
  await expect(history).toContainText(reference);
  await expect(history).toContainText("1 × Daily Walker, Bone, size 11");
  await expect(history).toContainText("$95");
  await page
    .getByRole("button", { name: "View sizes for Daily Walker" })
    .click();
  await expect(sizeRadio(page, 11)).toBeDisabled();
});

test("version B: size first shows only shoes in stock and adds from the grid", async ({
  page,
}) => {
  await page.goto("/b.html");
  await expect(page.locator("#results-summary")).toContainText(
    "Pick your size",
  );
  await page.locator('label[for="shop-size-13"]').click();
  await expect(page.locator("#results-summary")).toHaveText(
    "5 of 6 styles are in stock in size 13.",
  );
  await expect(page.locator(".product-card")).toHaveCount(5);
  await expect(page.getByRole("heading", { name: "Trail Light" })).toHaveCount(
    0,
  );

  const add = page.getByRole("button", { name: "Add Daily Walker in size 13" });
  await add.click();
  await expect(bagCount(page)).toHaveText("1");
  await add.click();
  await expect(page.locator(".product-card").first()).toContainText(
    "All 1 in stock in size 13 are already in your bag.",
  );
  await expect(bagCount(page)).toHaveText("1");
});

test("keyboard: choose a size and add to bag without a mouse", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "View sizes for Daily Walker" })
    .focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#detail-title")).toBeFocused();
  await page.locator("#detail-size-7").focus();
  await page.keyboard.press("Space");
  await expect(page.locator("#detail-size-7")).toBeChecked();
  for (let step = 0; step < 6; step += 1) {
    const isAdd = await page
      .getByRole("button", { name: "Add to bag" })
      .evaluate((button) => button === document.activeElement);
    if (isAdd) break;
    await page.keyboard.press("Tab");
  }
  await expect(page.getByRole("button", { name: "Add to bag" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(bagCount(page)).toHaveText("1");
});

test("improve: version B remembers your size after a reload, until reset", async ({
  page,
}) => {
  await page.goto("/b.html");
  await page.locator('label[for="shop-size-10"]').click();
  await page.reload();
  await expect(page.locator("#shop-size-10")).toBeChecked();
  await expect(page.locator("#results-summary")).toContainText(
    "in stock in size 10. We remembered your size",
  );
  await expect(page.locator(".product-card").first()).toBeVisible();
  await page.getByRole("button", { name: "Reset demo data" }).click();
  await expect(page.locator("#results-summary")).toContainText(
    "Pick your size",
  );
  await page.reload();
  await expect(page.locator("#shop-size-10")).not.toBeChecked();
});
