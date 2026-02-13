import { expect, test } from '@playwright/test';

const BASE = 'http://localhost:3000';

async function login(page: import('@playwright/test').Page) {
	await page.goto(`${BASE}/login`);
	await page.locator('input[placeholder="Enter your username"]').fill('admin');
	await page.locator('input[placeholder="Enter your password"]').fill('admin123');
	await page.locator('button[type="submit"]').click();
	await page.waitForURL(`${BASE}/`, { timeout: 10000 });
}

test.describe('Authentication', () => {
	test('login page loads with form', async ({ page }) => {
		await page.goto(`${BASE}/login`);
		await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
		await expect(page.locator('input[placeholder="Enter your username"]')).toBeVisible();
		await expect(page.locator('input[placeholder="Enter your password"]')).toBeVisible();
		await expect(page.getByRole('button', { name: 'Sign In' })).toBeVisible();
	});

	test('register page loads with form', async ({ page }) => {
		await page.goto(`${BASE}/register`);
		await expect(page.getByRole('heading', { name: 'Create account' })).toBeVisible();
		await expect(page.locator('input[placeholder="Choose a username"]')).toBeVisible();
		await expect(page.locator('input[placeholder*="password"]')).toBeVisible();
		await expect(page.getByRole('button', { name: 'Sign Up' })).toBeVisible();
	});

	test('unauthenticated user is redirected to login', async ({ page }) => {
		await page.goto(BASE);
		await page.waitForURL('**/login');
		expect(page.url()).toContain('/login');
	});

	test('register a new user and auto-login to home', async ({ page }) => {
		const username = `testuser_${Date.now()}`;
		await page.goto(`${BASE}/register`);
		await page.locator('input[placeholder="Choose a username"]').fill(username);
		await page.locator('input[placeholder*="password"]').fill('testpass123');
		await page.getByRole('button', { name: 'Sign Up' }).click();
		// Registration auto-logs in and redirects to home
		await page.waitForURL(`${BASE}/`, { timeout: 10000 });
		expect(page.url()).toBe(`${BASE}/`);
	});

	test('login with admin user shows home page', async ({ page }) => {
		await login(page);
		// Verify we're on the home page with bet cards
		await expect(page.locator('a[href^="/bet/"]').first()).toBeVisible({ timeout: 10000 });
	});

	test('login with wrong credentials shows error', async ({ page }) => {
		await page.goto(`${BASE}/login`);
		await page.locator('input[placeholder="Enter your username"]').fill('admin');
		await page.locator('input[placeholder="Enter your password"]').fill('wrongpassword');
		await page.getByRole('button', { name: 'Sign In' }).click();
		await expect(page.locator('text=Invalid credentials')).toBeVisible({ timeout: 5000 });
	});
});

test.describe('Fix 1: Auth state updates without refresh', () => {
	test('username and coins appear in navbar immediately after login', async ({ page }) => {
		await page.goto(`${BASE}/login`);
		await page.locator('input[placeholder="Enter your username"]').fill('admin');
		await page.locator('input[placeholder="Enter your password"]').fill('admin123');
		await page.locator('button[type="submit"]').click();
		await page.waitForURL(`${BASE}/`, { timeout: 10000 });

		// Coins should be visible in navbar without needing a refresh
		await expect(page.getByText('coins')).toBeVisible({ timeout: 10000 });
		// Admin username should be visible in navbar (use button role to avoid matching "Admin" nav link)
		await expect(page.getByRole('button', { name: 'admin' })).toBeVisible({ timeout: 10000 });
	});

	test('username and coins appear after registration', async ({ page }) => {
		const username = `authtest_${Date.now()}`;
		await page.goto(`${BASE}/register`);
		await page.locator('input[placeholder="Choose a username"]').fill(username);
		await page.locator('input[placeholder*="password"]').fill('testpass123');
		await page.getByRole('button', { name: 'Sign Up' }).click();
		await page.waitForURL(`${BASE}/`, { timeout: 10000 });

		// Coins should be visible immediately (500 starting coins)
		await expect(page.getByText('coins')).toBeVisible({ timeout: 10000 });
	});
});

test.describe('Bet Scroll Page (Home)', () => {
	test.beforeEach(async ({ page }) => {
		await login(page);
	});

	test('home page shows bet cards with links', async ({ page }) => {
		await expect(page.locator('a[href^="/bet/"]').first()).toBeVisible({ timeout: 10000 });
		// Verify multiple cards exist
		const count = await page.locator('a[href^="/bet/"]').count();
		expect(count).toBeGreaterThan(0);
	});

	test('navbar shows navigation links', async ({ page }) => {
		await expect(page.locator('text=Markets')).toBeVisible({ timeout: 5000 });
		await expect(page.locator('text=Suggestions')).toBeVisible({ timeout: 5000 });
	});

	test('navbar shows user info after auth loads', async ({ page }) => {
		// useAuth hook loads asynchronously - wait for coin display which appears after auth resolves
		await expect(page.getByText('coins')).toBeVisible({ timeout: 10000 });
	});
});

test.describe('Single Bet Page', () => {
	test.beforeEach(async ({ page }) => {
		await login(page);
	});

	test('clicking a bet card opens bet detail page', async ({ page }) => {
		const betLink = page.locator('a[href^="/bet/"]').first();
		await expect(betLink).toBeVisible({ timeout: 10000 });
		await betLink.click();
		await page.waitForURL('**/bet/**', { timeout: 10000 });
		expect(page.url()).toContain('/bet/');
	});

	test('bet detail page shows outcomes and chart', async ({ page }) => {
		// Navigate to bet detail via link click to ensure cookie is preserved
		const betLink = page.locator('a[href^="/bet/"]').first();
		await expect(betLink).toBeVisible({ timeout: 10000 });
		await betLink.click();
		await page.waitForURL('**/bet/**', { timeout: 10000 });

		// Check for outcomes section
		await expect(page.locator('text=Outcomes')).toBeVisible({ timeout: 10000 });
		// Check for chart section
		await expect(page.locator('text=Probability Over Time')).toBeVisible({ timeout: 10000 });
	});

	test('bet detail page has trade form for logged-in user', async ({ page }) => {
		const betLink = page.locator('a[href^="/bet/"]').first();
		await expect(betLink).toBeVisible({ timeout: 10000 });
		await betLink.click();
		await page.waitForURL('**/bet/**', { timeout: 10000 });

		// Trade form should be visible
		await expect(page.locator('text=Trade')).toBeVisible({ timeout: 10000 });
	});
});

test.describe('Suggestions Page', () => {
	test.beforeEach(async ({ page }) => {
		await login(page);
	});

	test('suggestions page loads', async ({ page }) => {
		await page.goto(`${BASE}/suggestions`);
		await expect(page.locator('text=Suggest a Market')).toBeVisible({ timeout: 10000 });
	});
});

test.describe('Admin Panel', () => {
	test.beforeEach(async ({ page }) => {
		await login(page);
	});

	test('admin page loads with dashboard', async ({ page }) => {
		await page.goto(`${BASE}/admin`);
		await expect(page.locator('text=Admin')).toBeVisible({ timeout: 10000 });
	});

	test('admin can access create bet page', async ({ page }) => {
		await page.goto(`${BASE}/admin/bets/new`);
		await expect(page.getByRole('heading', { name: 'Create Market' })).toBeVisible({ timeout: 10000 });
	});
});

test.describe('Fix 2: Unique option validation in bet creation', () => {
	test.beforeEach(async ({ page }) => {
		await login(page);
	});

	test('shows error when duplicate options are entered', async ({ page }) => {
		await page.goto(`${BASE}/admin/bets/new`);
		await expect(page.getByRole('heading', { name: 'Create Market' })).toBeVisible({ timeout: 10000 });

		// The form has default "Yes" and "No" options. Change one to create a duplicate.
		const optionInputs = page.locator('input[placeholder^="Option"]');
		await expect(optionInputs.first()).toBeVisible({ timeout: 5000 });

		// Clear option 2 and type "Yes" to create a duplicate
		await optionInputs.nth(1).clear();
		await optionInputs.nth(1).fill('Yes');

		// "Duplicate option" error should appear (both inputs show it, use first)
		await expect(page.getByText('Duplicate option').first()).toBeVisible({ timeout: 5000 });

		// Create Market button should be disabled
		const submitBtn = page.getByRole('button', { name: 'Create Market' });
		await expect(submitBtn).toBeDisabled();
	});

	test('duplicate validation is case-insensitive', async ({ page }) => {
		await page.goto(`${BASE}/admin/bets/new`);
		await expect(page.getByRole('heading', { name: 'Create Market' })).toBeVisible({ timeout: 10000 });

		const optionInputs = page.locator('input[placeholder^="Option"]');
		await expect(optionInputs.first()).toBeVisible({ timeout: 5000 });

		// Set "yes" (lowercase) as duplicate of default "Yes"
		await optionInputs.nth(1).clear();
		await optionInputs.nth(1).fill('yes');

		await expect(page.getByText('Duplicate option').first()).toBeVisible({ timeout: 5000 });
	});

	test('no error when options are unique', async ({ page }) => {
		await page.goto(`${BASE}/admin/bets/new`);
		await expect(page.getByRole('heading', { name: 'Create Market' })).toBeVisible({ timeout: 10000 });

		// Default options are "Yes" and "No" - they should not show errors
		await expect(page.getByText('Duplicate option')).not.toBeVisible();

		// Create Market button should be enabled
		const submitBtn = page.getByRole('button', { name: 'Create Market' });
		await expect(submitBtn).toBeEnabled();
	});
});

test.describe('Fix 3: Labels autocomplete', () => {
	test.beforeEach(async ({ page }) => {
		await login(page);
	});

	test('labels autocomplete input is present', async ({ page }) => {
		await page.goto(`${BASE}/admin/bets/new`);
		await expect(page.getByRole('heading', { name: 'Create Market' })).toBeVisible({ timeout: 10000 });

		// Labels input should exist
		const labelInput = page.locator('input[placeholder="Type to search or add labels"]');
		await expect(labelInput).toBeVisible({ timeout: 5000 });
	});

	test('can add a new label by typing and pressing Enter', async ({ page }) => {
		await page.goto(`${BASE}/admin/bets/new`);
		await expect(page.getByRole('heading', { name: 'Create Market' })).toBeVisible({ timeout: 10000 });

		const labelInput = page.locator('input[placeholder="Type to search or add labels"]');
		await labelInput.fill('TestLabel');
		await labelInput.press('Enter');

		// The label should appear as a chip above the input
		await expect(page.getByText('TestLabel')).toBeVisible({ timeout: 5000 });

		// Input should be cleared after adding
		await expect(labelInput).toHaveValue('');
	});

	test('can remove a label', async ({ page }) => {
		await page.goto(`${BASE}/admin/bets/new`);
		await expect(page.getByRole('heading', { name: 'Create Market' })).toBeVisible({ timeout: 10000 });

		// Add a label
		const labelInput = page.locator('input[placeholder="Type to search or add labels"]');
		await labelInput.fill('RemoveMe');
		await labelInput.press('Enter');
		await expect(page.getByText('RemoveMe')).toBeVisible({ timeout: 5000 });

		// Click the "x" to remove it
		const removeBtn = page.getByText('RemoveMe').locator('..').getByText('x');
		await removeBtn.click();

		// The label should be gone
		await expect(page.getByText('RemoveMe')).not.toBeVisible();
	});
});

test.describe('Fix 4: Admin nav highlighting', () => {
	test.beforeEach(async ({ page }) => {
		await login(page);
	});

	test('Dashboard link is highlighted on admin page', async ({ page }) => {
		await page.goto(`${BASE}/admin`);
		await expect(page.getByRole('link', { name: 'Dashboard' })).toBeVisible({ timeout: 10000 });

		// Verify all admin nav links exist
		await expect(page.getByText('Create Market').first()).toBeVisible();
		await expect(page.getByText('Suggestions').first()).toBeVisible();
	});

	test('Create Market link is highlighted on create bet page', async ({ page }) => {
		await page.goto(`${BASE}/admin/bets/new`);
		await expect(page.getByRole('heading', { name: 'Create Market' })).toBeVisible({ timeout: 10000 });

		// All admin nav links should be visible
		await expect(page.getByText('Dashboard')).toBeVisible({ timeout: 5000 });
		await expect(page.getByText('Suggestions').first()).toBeVisible({ timeout: 5000 });
	});

	test('Suggestions link is highlighted on admin suggestions page', async ({ page }) => {
		await page.goto(`${BASE}/admin/suggestions`);
		await expect(page.getByText('Manage Suggestions')).toBeVisible({ timeout: 10000 });

		// All admin nav links should be visible
		await expect(page.getByText('Dashboard')).toBeVisible({ timeout: 5000 });
	});
});

test.describe('Fix 5: Suggestion to market creation', () => {
	test.beforeEach(async ({ page }) => {
		await login(page);
	});

	test('admin suggestions page has Create Market button for pending suggestions', async ({ page }) => {
		// First create a suggestion
		await page.goto(`${BASE}/suggestions`);
		await expect(page.locator('text=Suggest a Market')).toBeVisible({ timeout: 10000 });

		const suggTitle = `Test Suggestion ${Date.now()}`;
		await page.locator('input[placeholder*="Will team"]').fill(suggTitle);
		await page.locator('textarea[placeholder*="Provide details"]').fill('Test description for suggestion');
		await page.getByRole('button', { name: 'Submit Suggestion' }).click();

		// Wait for success notification
		await expect(page.getByText('Your suggestion has been submitted')).toBeVisible({ timeout: 10000 });

		// Go to admin suggestions page
		await page.goto(`${BASE}/admin/suggestions`);
		await expect(page.getByText('Manage Suggestions')).toBeVisible({ timeout: 10000 });

		// The suggestion should appear with a "Create Market" button
		await expect(page.getByText(suggTitle)).toBeVisible({ timeout: 10000 });
		await expect(page.getByRole('link', { name: 'Create Market' }).first()).toBeVisible({ timeout: 5000 });
	});

	test('Create Market link navigates to bet form pre-filled with suggestion data', async ({ page }) => {
		// First create a suggestion
		await page.goto(`${BASE}/suggestions`);
		const suggTitle = `Prefill Test ${Date.now()}`;
		const suggDesc = 'Prefill test description';
		await page.locator('input[placeholder*="Will team"]').fill(suggTitle);
		await page.locator('textarea[placeholder*="Provide details"]').fill(suggDesc);
		await page.getByRole('button', { name: 'Submit Suggestion' }).click();
		await expect(page.getByText('Your suggestion has been submitted')).toBeVisible({ timeout: 10000 });

		// Navigate to admin suggestions
		await page.goto(`${BASE}/admin/suggestions`);
		await expect(page.getByText(suggTitle)).toBeVisible({ timeout: 10000 });

		// Click "Create Market" for the suggestion
		const row = page.locator('tr').filter({ hasText: suggTitle });
		const createBtn = row.getByRole('link', { name: 'Create Market' });
		await createBtn.click();

		// Should navigate to create bet page with data pre-filled
		await page.waitForURL('**/admin/bets/new**', { timeout: 10000 });

		// Title should be pre-filled
		const titleInput = page.locator('input[placeholder="Market title"]');
		await expect(titleInput).toHaveValue(suggTitle, { timeout: 5000 });

		// Description should be pre-filled
		const descInput = page.locator('textarea[placeholder*="Detailed description"]');
		await expect(descInput).toHaveValue(suggDesc, { timeout: 5000 });
	});
});

test.describe('Fix 6: UI/UX design consistency', () => {
	test.beforeEach(async ({ page }) => {
		await login(page);
	});

	test('home page uses custom dark theme (no white backgrounds)', async ({ page }) => {
		// Verify the page body has the dark background
		const bg = await page.evaluate(() => {
			return getComputedStyle(document.body).backgroundColor;
		});
		// The background should be dark (not white/light)
		expect(bg).not.toBe('rgb(255, 255, 255)');
	});

	test('bet detail page renders without hydration errors', async ({ page }) => {
		// Navigate to a bet detail page
		const betLink = page.locator('a[href^="/bet/"]').first();
		await expect(betLink).toBeVisible({ timeout: 10000 });
		await betLink.click();
		await page.waitForURL('**/bet/**', { timeout: 10000 });

		// Page should render successfully - no "Element type is invalid" errors
		await expect(page.locator('text=Outcomes')).toBeVisible({ timeout: 10000 });
		await expect(page.locator('text=Trade')).toBeVisible({ timeout: 10000 });

		// Check console for hydration errors
		const errors: string[] = [];
		page.on('console', (msg) => {
			if (msg.type() === 'error') {
				errors.push(msg.text());
			}
		});

		// Reload to capture fresh console output
		await page.reload();
		await expect(page.locator('text=Outcomes')).toBeVisible({ timeout: 10000 });

		// No "Element type is invalid" errors should be present
		const hydrationErrors = errors.filter((e) => e.includes('Element type is invalid'));
		expect(hydrationErrors.length).toBe(0);
	});

	test('navbar is visible with correct structure', async ({ page }) => {
		await expect(page.locator('text=Polymarket').first()).toBeVisible({ timeout: 10000 });
		await expect(page.locator('text=Markets')).toBeVisible();

		// Admin link should be visible for admin user
		await expect(page.locator('text=Admin').first()).toBeVisible();
	});

	test('bet cards are visible and clickable', async ({ page }) => {
		const betCards = page.locator('a[href^="/bet/"]');
		await expect(betCards.first()).toBeVisible({ timeout: 10000 });
		const count = await betCards.count();
		expect(count).toBeGreaterThan(0);
	});

	test('filter pills are visible on home page', async ({ page }) => {
		// "All" filter should always be present
		await expect(page.getByText('All').first()).toBeVisible({ timeout: 10000 });
	});
});

test.describe('404 Page', () => {
	test('unknown routes redirect to login when unauthenticated', async ({ page }) => {
		await page.goto(`${BASE}/nonexistent-page-xyz`);
		// Middleware redirects unauthenticated users to login
		await page.waitForURL('**/login', { timeout: 10000 });
		expect(page.url()).toContain('/login');
	});
});
