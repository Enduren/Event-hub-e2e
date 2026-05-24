// @ts-check
import { test, expect } from '@playwright/test';
import { LoginPage } from './Page/loginPage';






test.describe('test eventhub', () => {
        test('Assert Event Hub is accessible', async ({ page }) => {
        const loginPage = new LoginPage(page);
        await loginPage.navigate();
        
        //Assert the page title matches /EventHub/
        await expect(page).toHaveTitle(/EventHub/);

        //Assert the email field is visible
        await expect(loginPage.emailInput).toBeVisible();

        //Assert the password field is visible
        await expect(loginPage.passwordInput).toBeVisible();

        //Assert the sign in button is visible
        await expect(loginPage.signInButton).toBeVisible();

        })

        
            
            //create a new test that receives { page, browser }
            test('Compare page fixture and browser context', async ({ page, browser }) => {
                //Call your openLoginPage(page) helper
                const loginPage = new LoginPage(page);
        
                //Fill the email textbox with beginner@sample.com
                await loginPage.emailInput.fill('beginner@sample.com');

                //Assert the email textbox value is correct
                await expect(loginPage.emailInput).toHaveValue('beginner@sample.com');

                //Step 2 — Create a fresh browser context manually
                //Create const isolatedContext = await browser.newContext()
                const isolatedContext = await browser.newContext();

                //Create a new page on that isolated context
                const isolatedPage = await isolatedContext.newPage();

                //Navigate isolatedPage to ${BASE_URL}/login using the full URL
                await isolatedPage.goto(`${process.env.BASE_URL}/login`);

                //Assert the Sign in to EventHub heading is visible on isolatedPage
                await expect(isolatedPage.getByRole('heading', { name: 'Sign in to EventHub' })).toBeVisible();
            
                //Assert the email field on isolatedPage is empty
                await expect(isolatedPage.getByRole('textbox', { name: 'Email' })).toBeEmpty();

                //Close isolatedContext at the end of the test
                await isolatedContext.close();

                
   

            })
        
})  

