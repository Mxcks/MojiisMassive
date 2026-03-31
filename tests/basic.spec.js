const { test, expect } = require('@playwright/test');

test.describe('Basic Page Load', () => {
  test('test-harness page loads', async ({ page }) => {
    await page.goto('/test-harness.html');
    
    // Check page title
    await expect(page).toHaveTitle(/Transmission Test Harness/);
    
    // Check main elements exist
    await expect(page.locator('#testContent')).toBeVisible();
    await expect(page.locator('button:has-text("Generate Emoji Payload")')).toBeVisible();
    await expect(page.locator('#generatedPayload')).toBeVisible();
    
    console.log('Page loaded successfully');
  });

  test('platform-standard page loads', async ({ page }) => {
    await page.goto('/platform-standard.html');
    
    await expect(page).toHaveTitle(/Emoji Transmission Standard/);
    // Platform grid has 8 platforms, integration guide has 4 more cards
    await expect(page.locator('.platform-card')).toHaveCount(12);
    
    console.log('Platform standard page loaded');
  });

  test('moji-platform page loads', async ({ page }) => {
    await page.goto('/moji-platform.html');
    
    await expect(page).toHaveTitle(/Moji Platform/);
    // Tabs are divs with class "tab"
    await expect(page.locator('.tab')).toHaveCount(4);
    
    console.log('Moji platform page loaded');
  });
});

test.describe('Encode-Decode Roundtrip', () => {
  test('should encode and decode simple HTML', async ({ page }) => {
    await page.goto('/test-harness.html');
    
    // Clear textarea and enter content
    await page.fill('#testContent', '<h1>Test</h1>');
    
    // Click generate
    await page.click('button:has-text("Generate Emoji Payload")');
    
    // Wait for emoji to appear (check it contains emoji characters)
    await page.waitForFunction(() => {
      const el = document.getElementById('generatedPayload');
      return el && el.textContent.length > 10;
    });
    
    // Check emoji was generated
    const emojiPayload = await page.textContent('#generatedPayload');
    console.log('Generated payload length:', emojiPayload.length);
    
    expect(emojiPayload.length).toBeGreaterThan(10);
    
    // Fill in verify section
    await page.fill('#originalPayloadInput', emojiPayload);
    await page.fill('#receivedPayload', emojiPayload);
    
    // Click verify
    await page.click('button:has-text("Verify & Decode")');
    
    // Wait for results panel to be visible
    await page.waitForFunction(() => {
      const panel = document.getElementById('resultsPanel');
      return panel && panel.style.display !== 'none';
    });
    
    // Check results panel is visible
    const resultsVisible = await page.isVisible('#resultsPanel');
    expect(resultsVisible).toBe(true);
    
    // Check decoded content - JSON wrapped structure
    const decodedContent = await page.inputValue('#decodedContent');
    console.log('Decoded content preview:', decodedContent.substring(0, 100));
    
    // Should be valid output (JSON payload) without errors
    expect(decodedContent.length).toBeGreaterThan(0);
    expect(decodedContent).not.toContain('ERROR');
    
    // Check the emoji payload was actually generated with content
    const resultsText = await page.textContent('#testResults');
    expect(resultsText).toContain('DECODABLE');
  });
});

test.describe('Platform Registry', () => {
  test('should show all platforms with correct tiers', async ({ page }) => {
    await page.goto('/platform-standard.html');
    
    // Check WhatsApp is in the table
    const tableText = await page.textContent('table.comparison-table');
    expect(tableText).toContain('WhatsApp');
    expect(tableText).toContain('Telegram');
    
    // Check specific platform cards exist (first card in grid)
    await expect(page.locator('.platform-grid .platform-card:has-text("WhatsApp")')).toBeVisible();
    await expect(page.locator('.platform-grid .platform-card:has-text("Telegram")')).toBeVisible();
    await expect(page.locator('.platform-grid .platform-card:has-text("iMessage")')).toBeVisible();
  });
});
