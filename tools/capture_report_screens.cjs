const fs = require('fs');
const path = require('path');
const { chromium } = require('C:\\Users\\ADMIN\\.cache\\codex-runtimes\\codex-primary-runtime\\dependencies\\node\\node_modules\\playwright');

const OUT_DIR = path.join('D:\\FITNESSTRACKER', 'tools', 'captured_screens');
fs.mkdirSync(OUT_DIR, { recursive: true });

const BASE = 'http://127.0.0.1:4173';

async function shot(page, name, opts = {}) {
  await page.screenshot({
    path: path.join(OUT_DIR, name),
    fullPage: false,
    ...opts,
  });
}

async function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Users\\ADMIN\\AppData\\Local\\ms-playwright\\chromium-1217\\chrome-win64\\chrome.exe',
  });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1200 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();

  const stamp = Date.now();
  const email = `gymos.report.${stamp}@example.com`;
  const password = 'Gymos1234';

  await page.goto(`${BASE}/auth/login`, { waitUntil: 'domcontentloaded' });
  await wait(2500);
  await shot(page, '01_login.png');

  await page.goto(`${BASE}/auth/register`, { waitUntil: 'domcontentloaded' });
  await wait(2500);
  await shot(page, '02_register.png');

  await page.getByPlaceholder('John Doe').fill('Report Demo User');
  await page.getByPlaceholder('you@example.com').fill(email);
  await page.locator('input[type="password"]').fill(password);
  await page.getByRole('button', { name: /create account/i }).click();
  await page.waitForURL(/auth\/onboarding/, { timeout: 30000 });
  await wait(2500);
  await shot(page, '03_onboarding.png');

  await page.getByRole('button', { name: /member/i }).click();
  await page.getByRole('button', { name: /initialize access/i }).click();
  await page.waitForURL(/\/member$/, { timeout: 30000 });
  await wait(1500);
  await shot(page, '04_member_dashboard.png');

  await page.goto(`${BASE}/member/profile`, { waitUntil: 'domcontentloaded' });
  await wait(1500);
  await shot(page, '05_profile.png');

  await page.goto(`${BASE}/member/workout`, { waitUntil: 'domcontentloaded' });
  await wait(1000);
  await shot(page, '06_workout_start.png');
  await page.getByRole('button', { name: /start empty workout/i }).click();
  await page.waitForTimeout(1200);
  await page.getByRole('button', { name: /add exercise/i }).click();
  await page.waitForTimeout(1200);
  await page.getByPlaceholder('Search exercises...').fill('bench');
  await page.waitForTimeout(600);
  await page.getByRole('button', { name: /bench press/i }).first().click();
  await page.waitForTimeout(1000);
  await shot(page, '07_workout_active.png');

  const numericInputs = page.locator('input[type="number"]');
  await numericInputs.first().fill('40');
  await page.locator('input[type="text"]').last().fill('12');
  await page.locator('button').filter({ hasText: /^finish$/i }).click();
  await page.waitForURL(/member\/history/, { timeout: 30000 });
  await wait(1500);
  await shot(page, '08_workout_history.png');

  await page.goto(`${BASE}/member/community`, { waitUntil: 'domcontentloaded' });
  await wait(2000);
  await shot(page, '09_community.png');

  await page.goto(`${BASE}/report.html?screen=admin`, { waitUntil: 'domcontentloaded' });
  await wait(1500);
  await shot(page, '10_admin_dashboard.png');

  await page.goto(`${BASE}/report.html?screen=coach`, { waitUntil: 'domcontentloaded' });
  await wait(1500);
  await shot(page, '11_coach_dashboard.png');

  await browser.close();
  console.log(`Captured screenshots to ${OUT_DIR}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
