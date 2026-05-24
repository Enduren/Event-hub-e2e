// @ts-check
import { test, expect } from '@playwright/test';
import { LoginPage } from './Page/loginPage';
import loginCred from '../loginCred.json';



test.describe('Event Hub Refund Eligibility Suite', () => {

    test('Single ticket booking is eligible for refund', async ({ page }) => {
        // Step 1 — Login
        await page.goto('/login');
        const loginPage = new LoginPage(page);
        await loginPage.login();

        // Step 2 — Book first event with 1 ticket (default)
        await page.goto('/events');
        
        const firstCard = page.getByTestId('event-card').first();
        await firstCard.getByTestId('book-now-btn').click();

        await page.getByLabel('Full Name').fill('Test User');
        await page.locator('#customer-email').fill(loginCred.email);
        await page.getByRole('textbox', { name: 'Phone Number*' }).fill('1234567890');
        await page.locator('.confirm-booking-btn').click();

        // Step 3 — Navigate to booking detail
        await page.getByRole('link', { name: 'View My Bookings' }).click();
        await expect(page).toHaveURL(/.*\/bookings/);
        
        await page.getByRole('button', { name: 'View Details' }).first().click();
        await expect(page.getByText('Booking Information')).toBeVisible();

        // Step 4 — Validate booking ref matches event title first letter
        const bookingRefText = (await page.locator('.booking-ref').innerText()).trim();
        const eventTitleText = (await page.locator('h1').innerText()).trim();
        
        // Assert validation rule
        expect(bookingRefText[0].toUpperCase()).toBe(eventTitleText[0].toUpperCase());

        // Step 5 — Check refund eligibility (Spinner Assertion)
        await page.getByRole('button', { name: 'Check Refund Eligibility' }).click();
        
        // Assert: spinner element (#refund-spinner) is immediately visible
        await expect(page.locator('#refund-spinner')).toBeVisible();
        // Assert: spinner is no longer visible within 6 seconds (overriding global 5s default)
        await expect(page.locator('#refund-spinner')).toBeHidden({ timeout: 6000 });

        // Step 6 — Validate result
        const resultContainer = page.locator('#refund-result');
        await expect(resultContainer).toBeVisible();
        await expect(resultContainer).toContainText('Eligible for refund');
        await expect(resultContainer).toContainText('Single-ticket bookings qualify for a full refund');
    });

    test('Group ticket booking is NOT eligible for refund', async ({ page }) => {
        // Step 1 — Login
        await page.goto('/login');
        const loginPage = new LoginPage(page);
        await loginPage.login();

        // Step 2 — Book first event with 3 tickets
        await page.goto('/events');
        
        const firstCard = page.getByTestId('event-card').first();
        await firstCard.getByTestId('book-now-btn').click();

        // Locate the increment button with button:has-text("+") and click it twice
        const incrementButton = page.locator('button:has-text("+")');
        await incrementButton.click();
        await incrementButton.click();

        await page.getByLabel('Full Name').fill('Group Test User');
        await page.locator('#customer-email').fill(loginCred.email);
        await page.getByRole('textbox', { name: 'Phone Number*' }).fill('1234567890');
        await page.locator('.confirm-booking-btn').click();

        // Step 3 — Navigate to booking detail
        await page.getByRole('link', { name: 'View My Bookings' }).click();
        await expect(page).toHaveURL(/.*\/bookings/);
        
        await page.getByRole('button', { name: 'View Details' }).first().click();
        await expect(page.getByText('Booking Information')).toBeVisible();

        // Step 4 — Validate booking ref matches event title first letter
        const bookingRefText = (await page.locator('.booking-ref').innerText()).trim();
        const eventTitleText = (await page.locator('h1').innerText()).trim();
        expect(bookingRefText[0].toUpperCase()).toBe(eventTitleText[0].toUpperCase());

        // Step 5 — Check refund eligibility (Spinner Assertion)
        await page.getByRole('button', { name: 'Check Refund Eligibility' }).click();
        
        // Assert: spinner element (#refund-spinner) is immediately visible
        await expect(page.locator('#refund-spinner')).toBeVisible();
        await expect(page.locator('#refund-spinner')).toBeHidden({ timeout: 6000 });

        // Step 6 — Validate result (Group ticket deviations)
        const resultContainer = page.locator('#refund-result');
        await expect(resultContainer).toBeVisible();
        await expect(resultContainer).toContainText('Not eligible for refund');
        await expect(resultContainer).toContainText('Group bookings (3 tickets) are non-refundable');
    });
});