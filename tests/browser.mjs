import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { recipes as shakeRecipes } from '../src/content.ts';
import { dandyShake, savedRecipes } from '../src/savedRecipes.ts';

const base = process.env.STILLWELL_TEST_URL ?? 'http://localhost:3000';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',
  headless: true,
  args: ['--no-sandbox'],
});
const errors = [];
const context = await browser.newContext({ viewport: { width: 1440, height: 960 }, timezoneId: 'UTC' });
const page = await context.newPage();
page.on('pageerror', (error) => errors.push(error.message));
const staticBuild = process.env.STILLWELL_STATIC === '1';
if (staticBuild) page.on('request', (request) => {
  const url = new URL(request.url());
  if (url.origin !== new URL(base).origin || url.pathname.startsWith('/api/')) {
    errors.push(`Unexpected request in the standalone build: ${url}`);
  }
});
const nav = (label) => page.getByRole('link', { name: label, exact: true });
const progress = (label) => page.getByRole('progressbar', { name: label });

async function assertNoSourceLinks() {
  assert.equal(await page.getByText(/read the original|original notes|original text|from your notes/i).count(), 0);
  assert.equal(await page.locator('a[href="#original-notes"], a[download], main pre').count(), 0);
}

async function openRecipePhoto({ id, name }) {
  const card = page.locator('.recipe-card').filter({ has: page.getByRole('heading', { name, exact: true }) });
  const photo = card.locator('img');
  await photo.scrollIntoViewIfNeeded();
  await photo.evaluate((img) => img.decode());
  assert.equal(await photo.getAttribute('src'), `/images/${id}.webp`);
  assert.ok((await photo.getAttribute('alt'))?.trim());
  const { x, y, width, height } = await photo.boundingBox();
  assert.ok(width > 0 && height > 0);
  await page.mouse.click(x + width / 2, y + height / 2);
  const dialog = page.getByRole('dialog', { name, exact: true });
  const detail = dialog.locator('img');
  await detail.evaluate((img) => img.decode());
  assert.equal(await detail.getAttribute('src'), await photo.getAttribute('src'));
  return dialog;
}

try {
  await page.clock.setFixedTime(new Date('2026-12-08T15:30:00Z'));
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: 'Today’s routine' }).waitFor();
  assert.equal(await page.locator('#next-heading').textContent(), 'Sweet potato bites');
  await page.screenshot({ path: '/tmp/stillwell-desktop.png' });

  await page.getByRole('button', { name: 'Meals', exact: true }).click();
  const breakfast = page.locator('#slot-food-0');
  await breakfast.getByRole('button', { name: 'Log meal' }).dblclick();
  await breakfast.getByRole('button', { name: 'All Good' }).click();
  assert.equal(await progress('Calories').getAttribute('aria-valuenow'), '442');
  assert.equal(await progress('Protein').getAttribute('aria-valuenow'), '25');
  await page.getByRole('button', { name: 'View check-in history' }).click();
  await page.locator('.history-item').getByText('All Good').waitFor();

  await page.getByRole('switch', { name: 'Flare-up mode' }).click();
  await page.getByText('Targets paused for today').waitFor();
  await page.getByRole('heading', { name: 'Plain chicken & white rice' }).waitFor();
  assert.equal(await progress('Calories').count(), 0);
  await breakfast.getByRole('heading', { name: 'Peanut butter oats & eggs' }).waitFor();
  await page.reload();
  await page.getByText('Targets paused for today').waitFor();
  await page.getByRole('switch', { name: 'Flare-up mode' }).click();
  assert.equal(await progress('Calories').getAttribute('aria-valuenow'), '442');

  await nav('Recipes').click();
  const recipes = page.getByRole('button', { name: 'View recipe' });
  assert.equal(await recipes.count(), 5);
  for (const [index, recipe] of shakeRecipes.entries()) {
    const dialog = await openRecipePhoto(recipe);
    await dialog.getByRole('heading', { name: 'Ingredients' }).waitFor();
    assert.ok(await dialog.locator('.ingredients dd').count() >= 4);
    assert.equal(await dialog.locator('.recipe-steps li').count(), 3);
    await dialog.getByText('IBS prep tip').waitFor();
    if (index === 2) {
      await dialog.getByRole('button', { name: 'Use for today’s shake' }).click();
      await dialog.getByRole('button', { name: 'Planned for today' }).waitFor();
    }
    await dialog.getByRole('button', { name: 'Close recipe' }).click();
  }
  await page.screenshot({ path: '/tmp/stillwell-recipes.png' });

  await page.getByRole('button', { name: 'Saved recipes', exact: true }).click();
  assert.equal(await page.locator('.saved-recipe-card').count(), 21);
  await assertNoSourceLinks();
  for (const recipe of savedRecipes) {
    const dialog = await openRecipePhoto(recipe);
    await dialog.getByRole('button', { name: 'Close recipe' }).click();
  }
  await page.getByRole('button', { name: 'View Mughlai Chicken Handi', exact: true }).click();
  let savedDialog = page.getByRole('dialog', { name: 'Mughlai Chicken Handi' });
  await savedDialog.getByText('From @chef_nehalkarkera', { exact: true }).waitFor();
  assert.equal(await savedDialog.locator('ol li').count(), 8);
  await savedDialog.getByText('150 ml water', { exact: true }).waitFor();
  await page.keyboard.press('Escape');
  await savedDialog.waitFor({ state: 'hidden' });
  await page.getByRole('button', { name: 'Shakes', exact: true }).click();
  assert.equal(await page.locator('.saved-recipe-card').count(), 7);
  await page.getByRole('button', { name: 'View High-Calorie Shake', exact: true }).click();
  savedDialog = page.getByRole('dialog', { name: 'High-Calorie Shake' });
  await savedDialog.getByText('1,700', { exact: true }).waitFor();
  await savedDialog.getByText('49.7 g', { exact: true }).waitFor();
  await savedDialog.getByText(/200 g whole grain oats/).waitFor();
  await savedDialog.getByRole('button', { name: 'Close recipe' }).click();
  await page.reload();
  await page.getByRole('heading', { name: 'Saved recipes', exact: true }).waitFor();
  assert.equal(await page.locator('.saved-recipe-card').count(), 21);
  await page.screenshot({ path: '/tmp/stillwell-saved-recipes.png' });
  await page.getByRole('button', { name: 'View Chocolate Coconut Shake' }).click();
  await page.getByRole('dialog', { name: 'Chocolate Coconut Shake' }).getByText('2 soft dates', { exact: true }).waitFor();
  await page.getByRole('button', { name: 'Close recipe' }).click();
  await page.getByRole('button', { name: 'Groceries', exact: true }).click();
  await page.getByRole('heading', { name: 'Groceries', exact: true }).waitFor();
  await page.getByRole('heading', { name: 'Shake bases' }).waitFor();
  await assertNoSourceLinks();
  await page.getByRole('link', { name: 'Browse saved product links and diet costs' }).click();
  await page.getByRole('heading', { name: 'Food references', exact: true }).waitFor();
  await assertNoSourceLinks();
  assert.equal(await page.locator('.food-product').count(), 59);
  assert.equal(await page.locator('.food-product a').count(), 58);
  const foodText = await readFile(new URL('../src/foodReference.txt', import.meta.url), 'utf8');
  const productLinks = foodText.match(/https:\/\/\S+/g).filter((url) => !url.endsWith('...'));
  assert.deepEqual(await page.locator('.food-product a').evaluateAll((links) => links.map((a) => a.href)), productLinks);
  assert.equal(await page.locator('.food-product a[href="https://amzn.to/4cDunFt"]').count(), 2);
  await page.getByText('Incomplete Blinkit link', { exact: true }).waitFor();
  await page.getByRole('button', { name: 'Meal plans and costs', exact: true }).click();
  await page.getByText('₹120', { exact: true }).waitFor();
  await page.getByText('₹145 (± ₹20)', { exact: true }).waitFor();
  await page.getByText('3,100 kcal', { exact: true }).waitFor();
  await page.setViewportSize({ width: 320, height: 844 });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await assertNoSourceLinks();
  await page.getByRole('button', { name: 'Saved recipes', exact: true }).click();
  const dandy = await openRecipePhoto(dandyShake);
  await dandy.getByText('1,012', { exact: true }).waitFor();
  await dandy.getByText(/2 tbsp peanut butter \(reported weight 64 g\)/).waitFor();
  await dandy.getByRole('button', { name: 'Close recipe' }).click();
  await page.setViewportSize({ width: 1440, height: 960 });

  await nav('Today’s Timeline').click();
  await page.getByRole('heading', { name: 'Strawberry Chia shake', exact: true }).waitFor();

  await nav('Do’s & Don’ts').click();
  await page.getByRole('button', { name: 'Mark Eat slowly complete' }).click();
  await page.getByText('1 of 6 checked today').waitFor();
  await page.getByRole('button', { name: 'Done', exact: true }).click();
  assert.equal(await page.locator('.habit-item').count(), 1);
  await page.getByRole('button', { name: 'Daily routine', exact: true }).click();
  await page.getByRole('heading', { name: 'Daily routine', exact: true }).waitFor();
  await page.getByText('5:30–6:30 p.m.', { exact: true }).waitFor();
  await assertNoSourceLinks();
  await page.getByRole('button', { name: 'Movement', exact: true }).click();
  await page.getByRole('heading', { name: 'When walking brings on leg pain' }).waitFor();
  await page.reload();
  await page.getByRole('heading', { name: 'Strength after assessment' }).waitFor();
  await assertNoSourceLinks();
  await page.setViewportSize({ width: 320, height: 844 });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.goto(new URL('/#original-notes', base).href);
  await page.reload();
  await page.getByRole('heading', { name: 'Today’s routine' }).waitFor();
  await assertNoSourceLinks();
  await page.setViewportSize({ width: 1440, height: 960 });
  await nav('Today’s Timeline').click();
  assert.equal(await page.getByRole('button', { name: 'Mark Eat slowly incomplete' }).getAttribute('aria-pressed'), 'true');

  await nav('Settings').click();
  if (staticBuild) {
    await page.getByRole('heading', { name: 'Timeline reminders' }).waitFor();
    assert.equal(await page.getByRole('button', { name: 'Enable device reminders' }).count(), 0);
  } else {
    await page.getByRole('heading', { name: 'Device reminders' }).waitFor();
  }
  await page.getByLabel('Schedule a workout').uncheck();
  await page.getByLabel('Daily calories (kcal)').fill('2500');
  await page.getByRole('button', { name: 'Save preferences' }).click();
  await page.getByText('Preferences saved.').waitFor();
  await nav('Today’s Timeline').click();
  assert.equal(await page.locator('#slot-workout').count(), 0);
  assert.equal(await progress('Calories').getAttribute('aria-valuemax'), '2500');
  assert.equal(await progress('Calories').getAttribute('aria-valuenow'), '442');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: '/tmp/stillwell-mobile.png' });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const nutritionY = (await page.getByRole('heading', { name: 'Daily nutrition' }).boundingBox()).y;
  const timelineY = (await page.getByRole('heading', { name: 'Your timeline' }).boundingBox()).y;
  assert.ok(nutritionY < timelineY);
  await nav('Recipes').click();
  await page.getByRole('button', { name: 'Saved recipes', exact: true }).click();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.getByRole('button', { name: 'View Crispy Potato Bread Bites', exact: true }).click();
  await page.getByRole('dialog', { name: 'Crispy Potato Bread Bites' }).getByText('1 tbsp table salt', { exact: true }).waitFor();
  await page.getByRole('button', { name: 'Close recipe' }).click();
  await nav('Skin care').click();
  await page.getByRole('heading', { name: 'Skin care', exact: true }).waitFor();
  await page.getByRole('heading', { name: 'Morning routine' }).waitFor();
  await page.getByRole('heading', { name: 'Night routine' }).waitFor();
  await page.getByText(/Reapply every two hours outdoors/).waitFor();
  const budgetSkinCare = page.getByRole('region', { name: 'Budget alternatives' });
  await budgetSkinCare.getByText(/Dove Cream Beauty Bathing Bar/).waitFor();
  await budgetSkinCare.getByText(/Dermatouch SPF 50 Gel/).waitFor();
  await budgetSkinCare.getByText(/Nivea Soft Cream/).waitFor();
  for (const price of ['₹50 – ₹65', '₹140 – ₹175', '₹60 – ₹100']) {
    await budgetSkinCare.getByText(price, { exact: true }).waitFor();
  }
  assert.equal(await nav('Skin care').getAttribute('aria-current'), 'page');
  for (const width of [320, 721, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Skin care layout overflows at ${width}px`);
  }
  await page.reload();
  await page.getByRole('heading', { name: 'What to expect' }).waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Grooming', exact: true }).click();
  await page.getByRole('heading', { name: 'Grooming', exact: true }).waitFor();
  await page.getByRole('heading', { name: 'Hair and scalp' }).waitFor();
  await assertNoSourceLinks();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.getByRole('link', { name: 'cleanser, moisturizer, and sunscreen routine' }).click();
  await page.getByRole('heading', { name: 'Skin care', exact: true }).waitFor();
  await nav('Settings').click();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

  await page.clock.setFixedTime(new Date('2026-12-09T10:40:00Z'));
  await page.reload();
  await nav('Today’s Timeline').click();
  assert.equal(await page.getByRole('switch', { name: 'Flare-up mode' }).getAttribute('aria-checked'), 'false');
  assert.equal(await progress('Calories').getAttribute('aria-valuenow'), '0');

  assert.deepEqual(errors, []);
  console.log('Browser checks passed for all five tabs, tracking, persistence, rollover, and mobile layout.');
} finally {
  await browser.close();
}
