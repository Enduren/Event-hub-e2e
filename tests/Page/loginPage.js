// @ts-check
import { expect } from '@playwright/test';
import loginCred from '../../loginCred.json';

export class LoginPage {
    /**
     * @param {import('@playwright/test').Page} page
     */
    constructor(page) {
        this.page = page;
        this.emailInput = page.getByRole('textbox', { name: 'Email' });
        this.passwordInput = page.getByRole('textbox', { name: 'Password' });
        this.signInButton = page.getByRole('button', { name: 'Sign In' });
    }

    async navigate() {
        await this.page.goto('/login');
    }
    
    async login() {
        await this.emailInput.fill(loginCred.email);
        await this.passwordInput.fill(loginCred.password);
        await this.signInButton.click();
        
        // Assert login was successful
        await expect(this.page.getByRole('heading', { name: 'Featured Events' })).toBeVisible();
    }
}