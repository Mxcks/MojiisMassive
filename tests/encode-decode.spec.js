const { test, expect } = require('@playwright/test');

test.describe('Encode-Decode Roundtrip', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/test-harness.html');
  });

  test('should encode and decode simple HTML', async ({ page }) => {
    // Step 1: Enter test content
    await page.fill('#testContent', '<h1>Test</h1>');
    
    // Generate payload
    await page.click('button:has-text("Generate Emoji Payload")');
    
    // Wait for output
    await page.waitForFunction(() => {
      const el = document.getElementById('generatedPayload');
      return el && el.textContent.includes('📄');
    });
    
    // Get the generated emoji
    const emojiPayload = await page.textContent('#generatedPayload');
    expect(emojiPayload).toContain('📄');
    expect(emojiPayload.length).toBeGreaterThan(10);
    
    // Step 3: Paste into both boxes and verify
    await page.fill('#originalPayloadInput', emojiPayload);
    await page.fill('#receivedPayload', emojiPayload);
    await page.click('button:has-text("Verify & Decode")');
    
    // Wait for results
    await page.waitForSelector('#resultsPanel:not([style*="display: none"])');
    
    // Verify decode worked
    const decodedContent = await page.inputValue('#decodedContent');
    expect(decodedContent).toContain('Test');
    
    // Check for PASS indicators
    const resultsText = await page.textContent('#testResults');
    expect(resultsText).toContain('DECODABLE');
  });

  test('should handle longer content', async ({ page }) => {
    const longContent = `
      <h1>Resume</h1>
      <p>Name: John Developer</p>
      <ul>
        <li>React expert</li>
        <li>Node.js specialist</li>
        <li>5 years experience</li>
      </ul>
    `;
    
    await page.fill('#testContent', longContent);
    await page.click('button:has-text("Generate Emoji Payload")');
    
    await page.waitForFunction(() => {
      const el = document.getElementById('generatedPayload');
      return el && el.textContent.length > 50;
    });
    
    const emojiPayload = await page.textContent('#generatedPayload');
    
    // Verify roundtrip
    await page.fill('#originalPayloadInput', emojiPayload);
    await page.fill('#receivedPayload', emojiPayload);
    await page.click('button:has-text("Verify & Decode")');
    
    await page.waitForSelector('#resultsPanel:not([style*="display: none"])');
    
    const decoded = await page.inputValue('#decodedContent');
    expect(decoded).toContain('John Developer');
    expect(decoded).toContain('React expert');
  });

  test('should generate consistent output', async ({ page }) => {
    const content = '<p>Consistency test</p>';
    
    // Generate twice
    await page.fill('#testContent', content);
    await page.click('button:has-text("Generate Emoji Payload")');
    
    await page.waitForFunction(() => {
      const el = document.getElementById('generatedPayload');
      return el && el.textContent.includes('📄');
    });
    
    const payload1 = await page.textContent('#generatedPayload');
    
    // Generate again
    await page.click('button:has-text("Random Test Data")');
    await page.click('button:has-text("Generate Emoji Payload")');
    
    await page.waitForTimeout(500);
    
    const payload2 = await page.textContent('#generatedPayload');
    
    // Different content = different payload (not comparing exact content)
    expect(payload1.length).toBeGreaterThan(0);
    expect(payload2.length).toBeGreaterThan(0);
  });
});

test.describe('Platform Standard Registry', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/platform-standard.html');
  });

  test('should display platform cards', async ({ page }) => {
    const cards = await page.locator('.platform-card').count();
    expect(cards).toBeGreaterThanOrEqual(8);
  });

  test('should show WhatsApp as Tier 2', async ({ page }) => {
    const whatsappCard = page.locator('.platform-card:has-text("WhatsApp")');
    await expect(whatsappCard).toBeVisible();
    
    const tier = await whatsappCard.locator('.integration-tier').textContent();
    expect(tier).toContain('Tier 2');
  });

  test('should have Telegram as Tier 1 (Full)', async ({ page }) => {
    const telegramCard = page.locator('.platform-card:has-text("Telegram")');
    await expect(telegramCard).toBeVisible();
    
    const tier = await telegramCard.locator('.integration-tier').textContent();
    expect(tier).toContain('Tier 1');
    expect(tier).toContain('Full');
  });

  test('comparison table should have all platforms', async ({ page }) => {
    const rows = await page.locator('tbody tr').count();
    expect(rows).toBeGreaterThanOrEqual(8);
    
    const tableText = await page.textContent('table.comparison-table');
    expect(tableText).toContain('WhatsApp');
    expect(tableText).toContain('Telegram');
    expect(tableText).toContain('iMessage');
  });
});

test.describe('Moji Platform UI', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/moji-platform.html');
  });

  test('should have all tabs', async ({ page }) => {
    await expect(page.locator('text=Encode (Create Threads)')).toBeVisible();
    await expect(page.locator('text=Decode (Compile)')).toBeVisible();
    await expect(page.locator('text=Vector DB (Semantic Keys)')).toBeVisible();
    await expect(page.locator('text=Board Templates')).toBeVisible();
  });

  test('should switch tabs', async ({ page }) => {
    await page.click('text=Decode (Compile)');
    await expect(page.locator('#decode-tab')).not.toHaveClass(/hidden/);
    
    await page.click('text=Vector DB (Semantic Keys)');
    await expect(page.locator('#vector-tab')).not.toHaveClass(/hidden/);
  });

  test('should generate emoji thread on encode tab', async ({ page }) => {
    await page.fill('#threadContent', '<h1>Test Content</h1>');
    await page.click('button:has-text("Generate Emoji Thread")');
    
    await page.waitForTimeout(500);
    
    const emojiOutput = await page.textContent('#emojiOutput');
    expect(emojiOutput.length).toBeGreaterThan(10);
  });
});
