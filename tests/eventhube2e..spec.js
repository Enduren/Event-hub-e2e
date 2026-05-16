// @ts-check
import { test, expect } from '@playwright/test';
import loginCred from '../loginCred.json';

test.describe('Event hub e2e tests', () => {
    
    test.beforeEach('Login to event hub', async ({ page }) => {
        await page.goto('/login');
        
        // Fixed: Swapped deprecated .type() with .fill()
        await page.getByRole('textbox', { name: 'Email' }).fill(loginCred.email);
        await page.getByRole('textbox', { name: 'Password' }).fill(loginCred.password);
        await page.getByRole('button', { name: 'Sign In' }).click();
        
        await expect(page.getByRole('heading', { name: 'Featured Events' })).toBeVisible();
    });

    test('add event', async ({ page }) => {
        
        // Click on <button> "Admin"
        await page.getByRole('button', { name: 'Admin' }).click();

        // Click on <a> "Manage Events"
        await page.getByRole('navigation').getByRole('link', { name: 'Manage Events' }).click();

        // 1. Generate 4 random digits (between 1000 and 9999)
        let eventTitle = `Testing ${Math.floor(1000 + Math.random() * 9000)}`;

        // 2. Fill the event title input with your dynamic variable
        await page.fill('[data-testid="event-title-input"]', eventTitle);

        // Select "Sports" on <select> #category
        await page.selectOption('#category', 'Sports');

        // Fill "Houston" on <input> #city
        await page.fill('#city', 'Houston');

        await page.getByRole('textbox', { name: 'Venue*' }).fill('NRG Stadium');

        // 1. Get the current date and time
        const futureDate = new Date();

        // 2. Add days to it (e.g., add 7 days into the future)
        futureDate.setDate(futureDate.getDate() + 7);

        // 3. Format it exactly the same way for the HTML input
        const datePart = futureDate.toLocaleDateString('sv'); 
        const timePart = futureDate.toTimeString().substring(0, 5); 
        const futureDateTimeString = `${datePart}T${timePart}`;

        // 4. Fill the element using Playwright
        await page.locator('[id="event-date-&-time"]').fill(futureDateTimeString);

        // Fill "150.00" on <input> #price-($)
        await page.fill('[id="price-($)"]', '150.00');

        // Fill "3" on <input> #total-seats
        await page.fill('#total-seats', '3');

        // Click on <button> "+ Add Event"
        await page.click('[data-testid="add-event-btn"]');

        // Assert that the creation success message pops up
        await expect(page.getByText('Event created!')).toBeVisible();

        // Step 3 — Go to events menu
        await page.click('[data-testid="nav-events"]');

        // Fill dynamic event title string into the Search field
        await page.getByRole('textbox', { name: 'Search events, venues…' }).fill(eventTitle);

        // Step 4 — Start booking
        await page.getByRole('link', { name: 'Book Now' }).click();

        // Match the event card page layout header matches your custom event title
        const eventCard = page.locator(`h1:has-text("${eventTitle}")`);
        await expect(eventCard).toBeVisible();

        // Read the seat count text from that card
        const seatCountText = await page.getByText('/ 3 seats').innerText();
        const match = seatCountText.match(/\d+/);
        const seatsBeforeBooking = match ? parseInt(match[0]) : 0;
        console.log(`Seats before booking: ${seatsBeforeBooking}`);

        // Step 5 — Fill booking form
        await page.getByLabel('Full Name').fill('Test User');
        await page.locator('#customer-email').fill('testuser@example.com');
        await page.getByRole('textbox', { name: 'Phone Number*' }).fill('1234567890');
        await page.getByRole('button', { name: 'Confirm Booking' }).click();

        // Step 6 — Verify booking confirmation
        const bookingConfirmationElement = await page.getByRole('heading', { name: 'Booking Confirmed! 🎉' }).first();
        await expect(bookingConfirmationElement).toBeVisible();
        const bookingRefElement = await page.locator('.booking-ref').first();
        await expect(bookingRefElement).toBeVisible();
        const bookingRefFromConfirmation = (await bookingRefElement.innerText()).trim();
        console.log(`Booking Reference: ${bookingRefFromConfirmation}`);
       
        // Step 7 — Verify in My Bookings
        await page.getByRole('link', { name: 'View My Bookings' }).click();
        await expect(page).toHaveURL(/.*\/bookings/);

        // Fixed: Scopes via `getByTestId('booking-card')` to fix layout strict mode violations
        const mySpecificBookingCard = page.getByTestId('booking-card').filter({ hasText: eventTitle });
        
        // Assert this specific card is visible
        await expect(mySpecificBookingCard).toBeVisible();

        // Click the "View Details" button ONLY inside this user's targeted card
        await mySpecificBookingCard.getByRole('button', { name: 'View Details' }).click();

        // Fixed: Extracted text safely without variable redeclaration collisions
        const cleanBookingRef = await mySpecificBookingCard.locator('.booking-ref').innerText();
        console.log(`Successfully opened details for Booking Reference: ${cleanBookingRef}`);

        // Step 8 — Verify seat reduction 
         // Step 3 — Go to events menu
        await page.click('[data-testid="nav-events"]');

        // Fill dynamic event title string into the Search field
        await page.getByRole('textbox', { name: 'Search events, venues…' }).fill(eventTitle);
        
    
        await page.waitForTimeout(3000); // Wait for the search results to update
        
        // 1. Locate the specific event card layout matching your unique dynamic title
        const myEventCard = page.locator('article, div').filter({ hasText: eventTitle });

        // 2. Scope the locator check ONLY inside this target card container
        const counterLocator = myEventCard.getByText('seats left!');

        // 3. Assert that the text updates dynamically to reflect 2 remaining seats
        await expect(counterLocator).toContainText('2');

    });
});