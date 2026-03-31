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
    await expect(page.locator('.platform-card')).toHaveCount(8);
    
    console.log('Platform standard page loaded');
  });

  test('moji-platform page loads', async ({ page }) => {
    await page.goto('/moji-platform.html');
    
    await expect(page).toHaveTitle(/Moji Platform/);
    await expect(page.locator('button:has-text("Encode")')).toBeVisible();
    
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
    
    // Wait for emoji to appear
    await page.waitForTimeout(1000);
    
    // Check emoji was generated
    const emojiPayload = await page.textContent('#generatedPayload');
    console.log('Generated payload:', emojiPayload.substring(0, 50) + '...');
    
    expect(emojiPayload.length).toBeGreaterThan(10);
    
    // Fill in verify section
    await page.fill('#originalPayloadInput', emojiPayload);
    await page.fill('#receivedPayload', emojiPayload);
    
    // Click verify
    await page.click('button:has-text("Verify & Decode")');
    
    // Wait for results
    await page.waitForTimeout(1000);
    
    // Check results panel is visible
    const resultsVisible = await page.isVisible('#resultsPanel');
    expect(resultsVisible).toBe(true);
    
    // Check decoded content contains our test
    const decodedContent = await page.inputValue('#decodedContent');
    console.log('Decoded content:', decodedContent.substring(0, 100));
    
    expect(decodedContent).toContain('Test');
  });
});

test.describe('Platform Registry', () => {
  test('should show all platforms with correct tiers', async ({ page }) => {
    await page.goto('/platform-standard.html');
    
    // Check WhatsApp is Tier 2
    const whatsappCard = page.locator('.platform-card:has-text("WhatsApp")');
    await expect(whatsappCard).toBeVisible();
    
    const tierBadge = whatsappCard.locator('.integration-tier');
    const tierText = await tierBadge.textContent();
    expect(tierText).toContain('Tier 2');
    
    // Check Telegram is Tier 1
    const telegramCard = page.locator('.platform-card:has-text("Telegram")');
    await expect(telegramCard).toBeVisible();
    
    const telegramTier = await telegramCard.locator('.integration-tier').textContent();
    expect(telegramTier).toContain('Tier 1');
  });

  test('comparison table has correct data', async ({ page }) => {
    await page.goto('/platform-standard.html');
    
    // Check table exists
    await expect(page.locator('table.comparison-table')).toBeVisible();
    
    // Check for expected platforms
    const tableText = await page.textContent('table.comparison-table');
    expect(tableText).toContain('WhatsApp');
    expect(tableText).toContain('Telegram');
    expect(tableText).toContain('iMessage');
    expect(tableText).toContain('SMS');
  });
});
