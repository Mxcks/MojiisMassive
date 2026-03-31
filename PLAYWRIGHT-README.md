# Playwright Automated Testing

## What These Tests Cover

### ✅ CAN Test (Automated)
- **Encode-Decode Roundtrip**: Verify encoding and decoding work in same browser
- **UI Validation**: Check buttons, tabs, inputs exist and work
- **Payload Generation**: Verify emoji output is created correctly
- **Platform Registry**: Validate ETS-1.0 standard page loads with correct data
- **Cross-Browser**: Test in Chrome, Firefox, Safari
- **Mobile Responsive**: Test on simulated mobile devices
- **Screenshot Comparison**: Visual regression testing

### ❌ CANNOT Test (Requires Manual)
- **WhatsApp Transmission**: Can't automate phone apps
- **SMS Delivery**: Can't simulate cellular networks
- **Cross-Device Behavior**: Can't control multiple physical devices
- **Carrier Stripping**: Needs real platform transmission
- **Actual Loss Rates**: Needs real-world testing

---

## Installation

```bash
# Install Playwright and dependencies
npm install

# Install browser binaries (Chrome, Firefox, Safari)
npx playwright install
```

---

## Running Tests

```bash
# Run all tests
npm test

# Run with UI mode (interactive debugging)
npm run test:ui

# Run in debug mode (step through)
npm run test:debug

# Show test report
npm run test:report

# Run specific test file
npx playwright test tests/encode-decode.spec.js

# Run on specific browser
npx playwright test --project=chromium
```

---

## Test Structure

```
tests/
├── encode-decode.spec.js      # Roundtrip & payload tests
├── platform-standard.spec.js  # ETS-1.0 registry validation
└── moji-platform.spec.js      # Full platform UI tests
```

---

## Example Test Output

```
Running 15 tests using 3 workers

  ✓  encode-decode.spec.js:9:1 › Encode-Decode Roundtrip › should encode and decode simple HTML (1.2s)
  ✓  encode-decode.spec.js:35:1 › Encode-Decode Roundtrip › should handle longer content (1.5s)
  ✓  encode-decode.spec.js:64:1 › Encode-Decode Roundtrip › should generate consistent output (1.1s)
  ✓  platform-standard.spec.js:6:1 › Platform Standard Registry › should display platform cards (0.8s)
  ✓  platform-standard.spec.js:11:1 › Platform Standard Registry › should show WhatsApp as Tier 2 (0.9s)
  ...

  15 passed (5.8s)
```

---

## CI/CD Integration

Add to your GitHub Actions:

```yaml
name: Playwright Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npx playwright test
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
```

---

## Test Reports

After running tests, view detailed report:

```bash
npx playwright show-report
```

This opens an interactive HTML report showing:
- Which tests passed/failed
- Screenshots of failures
- Traces (click-by-click replay)
- Performance metrics
- Cross-browser comparisons

---

## Adding New Tests

Template for new test file:

```javascript
const { test, expect } = require('@playwright/test');

test.describe('Feature Name', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/your-file.html');
  });

  test('should do something', async ({ page }) => {
    // Interact with page
    await page.click('button');
    
    // Assert result
    await expect(page.locator('.result')).toContainText('expected');
  });
});
```

---

## Limitations & Manual Testing

Playwright covers ~60% of testing needs. You must still manually test:

| Test | Playwright | Manual | Why |
|------|-----------|--------|-----|
| Same-device roundtrip | ✅ | - | Browser can verify |
| Cross-device transmission | - | ✅ | Needs real phone |
| Platform carrier stripping | - | ✅ | Needs real WhatsApp/SMS |
| UI responsiveness | ✅ | - | Can simulate viewports |
| Encryption with real keys | ✅ | - | Browser can handle |
| Actual SMS delivery | - | ✅ | Needs cellular network |
| Different OS behavior | ⚠️ | ✅ | Simulated vs real devices |

---

## Recommended Testing Workflow

1. **Automated (Playwright)**: Run on every commit
   - Catches code regressions immediately
   - Validates UI still works
   - Tests multiple browsers automatically

2. **Manual (Device testing)**: Weekly or before releases
   - Send actual WhatsApp messages
   - Test on real iPhone/Android
   - Log transmission results
   - Update `platform-standard.html` data

3. **Hybrid**: Use Playwright to prepare test payloads, then manually send them

---

## Troubleshooting

**"Browser not found"**
```bash
npx playwright install chromium
```

**"Tests timeout"**
Increase timeout in `playwright.config.js`:
```javascript
timeout: 60 * 1000, // 60 seconds
```

**"Page not loading"**
Start local server first:
```bash
npx http-server -p 8080
```

---

## Summary

Playwright automates the repetitive browser testing but **cannot** replace real-world transmission testing. Use it for:
- Daily development verification
- CI/CD quality gates
- Cross-browser compatibility
- UI regression detection

Still need manual testing for:
- Platform transmission behavior
- Cross-device validation
- Real-world carrier survival
