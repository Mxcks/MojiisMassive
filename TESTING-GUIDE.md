# Moji Platform Testing Guide
## Discrete Deliverability vs Continuous Exploration Workflows

---

## WORKFLOW 1: DISCRETE DELIVERABILITY (Pass/Fail Testing)

These tests have clear success criteria. Run them to verify the system works.

### Test 1.1: Basic Encode-Decode Roundtrip
**Goal:** Verify encoding and decoding work on the same device

**Steps:**
1. Open `test-harness.html` in Chrome
2. In "Step 1", enter: `<h1>Test</h1>`
3. Click "🎴 Generate Emoji Payload"
4. Copy the emoji output
5. Paste it into "Step 3" (first box - Original)
6. Paste the SAME emoji into second box (Received)
7. Click "🔍 Verify & Decode"

**Pass Criteria:**
- [ ] Payload Length shows PASS
- [ ] Invisible Carriers shows PASS  
- [ ] Data Integrity shows "DECODABLE"
- [ ] Decoded Content shows your HTML

**If Fail:** The encoder/decoder is broken. Check browser console for errors.

---

### Test 1.2: Cross-Device Transmission (Your WhatsApp Test)
**Goal:** Verify data survives transmission between devices

**Steps:**
1. On computer: Open `test-harness.html`
2. Generate payload with: `<h1>Cross Device Test</h1><p>Timestamp: [current time]</p>`
3. Copy the emoji string
4. Send via WhatsApp to yourself
5. On phone: Open `test-harness.html` (use GitHub Pages or local server)
6. Paste ORIGINAL emoji in first box
7. Paste RECEIVED emoji (what came back) in second box
8. Click Verify

**Pass Criteria:**
- [ ] Data Integrity shows "DECODABLE"
- [ ] Decoded content matches what you sent
- [ ] Loss rate under 20%

**Your Result:** PASS (13% loss, still decodable)

---

### Test 1.3: Encryption Roundtrip
**Goal:** Verify encrypted payloads decode with correct key

**Steps:**
1. Open `moji-platform.html`
2. Select "Encode" tab
3. Enter test content: `Secret message 123`
4. Set Encryption Key: `testkey123`
5. Set Rights: "Private"
6. Click "🎴 Generate Emoji Thread"
7. Copy the emoji output
8. Switch to "Decode" tab
9. Paste emoji in decode box
10. Enter key: `testkey123`
11. Click "🔓 Compile & Render"

**Pass Criteria:**
- [ ] Rendered iframe shows "Secret message 123"
- [ ] Wrong key produces garbled output
- [ ] No key shows error or encrypted blob

---

### Test 1.4: Board Template Integration
**Goal:** Verify templates combine with content correctly

**Steps:**
1. Open `moji-platform.html`
2. Select "Encode" tab
3. Choose Board Template: "Resume"
4. Content will auto-populate with resume structure
5. Click "🎴 Generate Emoji Thread"
6. Copy emoji
7. Switch to "Decode" tab
8. Paste and click "🔓 Compile & Render"

**Pass Criteria:**
- [ ] Rendered output shows formatted resume (not just raw content)
- [ ] CSS styling applied (colored headers, proper layout)
- [ ] Template structure intact

---

## WORKFLOW 2: CONTINUOUS EXPLORATION (Ongoing Research)

These tests gather data over time. No pass/fail - just log observations.

### Test 2.1: Platform Loss Rate Tracking
**Goal:** Build database of how each platform behaves

**Steps:**
1. Open `platform-standard.html`
2. In "Live Transmission Test Logger", select platform
3. Run the standard test (simulated)
4. OR: Run real test - send actual emoji, log result
5. Export data periodically

**What to Log:**
```
Platform: WhatsApp
Date: [timestamp]
Original length: 1955 chars
Received length: 1708 chars
Loss rate: 13%
Decoded: YES/NO
Notes: [any observations]
```

**Exploration Questions:**
- Does loss rate vary by time of day?
- Does it vary by recipient (iPhone vs Android)?
- Do group chats vs DMs behave differently?

---

### Test 2.2: Carrier-Specific Testing
**Goal:** Identify which invisible characters survive on which platforms

**Steps:**
1. Open `test-harness.html`
2. Click "🧪 Test Individual Carriers"
3. This generates: `📄[ZWJ][ZWNJ][VAR0][VAR1][WJ][CGJ]🎯`
4. Send this via target platform
5. Receive and paste back
6. Compare byte patterns

**Log Each Carrier:**
| Platform | ZWJ | ZWNJ | VAR0 | VAR1 | WJ | CGJ |
|----------|-----|------|------|------|-----|-----|
| WhatsApp | ✓ | ✓ | ✓ | ✓ | ✗ | ✓ |
| iMessage | ✓ | ✓ | ✓ | ✓ | ✗ | ✗ |
| Telegram | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

**Exploration:** Find patterns. If WJ always fails on Apple platforms, we can exclude it from iOS encoding.

---

### Test 2.3: Payload Capacity Stress Testing
**Goal:** Find breaking points

**Steps:**
1. Test increasingly large payloads:
   - 100 chars → 500 chars → 1000 chars → 2000 chars → 5000 chars
2. For each size:
   - Encode
   - Send via WhatsApp
   - Attempt decode
   - Log success/failure

**What We're Looking For:**
- At what size does decode fail?
- Is failure gradual or sudden?
- Does adding redundancy help?

**Current Hypothesis:** WhatsApp can handle ~500 chars with current encoding

---

### Test 2.4: Character Set Edge Cases
**Goal:** Find which Unicode breaks the encoder

**Test Payloads:**
```html
<!-- Test 1: Emoji in content -->
<h1>Test with 😀 emoji inside</h1>

<!-- Test 2: Non-Latin scripts -->
<h1>日本語テスト</h1>
<h1>العربية</h1>
<h1>🎉 celebration</h1>

<!-- Test 3: Special HTML characters -->
<p>Test &amp; ampersand</p>
<p>Test &lt; brackets &gt;</p>
<p>Test "quotes" and 'apostrophes'</p>

<!-- Test 4: Newlines and whitespace -->
<pre>
Line 1
Line 2
    Indented
</pre>
```

**Log Results:**
- Which characters cause encoding to fail?
- Which cause decoding to fail?
- Are there workarounds?

---

## TESTING DECISION TREE

```
Start Test
    │
    ├─ Same device? ──► Run Test 1.1 (Roundtrip)
    │   └─ PASS? ──► System works locally
    │   └─ FAIL? ──► Check browser console
    │
    ├─ Different devices? ──► Run Test 1.2 (Cross-Device)
    │   └─ PASS? ──► Platform supports steganography
    │   └─ FAIL? ──► Run Test 2.2 (Carrier Testing) to find why
    │
    ├─ With encryption? ──► Run Test 1.3 (Encryption)
    │   └─ PASS? ──► Rights layer works
    │   └─ FAIL? ──► Check key handling
    │
    └─ With templates? ──► Run Test 1.4 (Boards)
        └─ PASS? ──► Three-tier complete
        └─ FAIL? ──► Check template merging
```

---

## RAPID VALIDATION CHECKLIST

Before any demo or important use:

**Pre-Flight (2 minutes):**
- [ ] Open `test-harness.html`
- [ ] Generate test payload
- [ ] Copy and paste into same page
- [ ] Verify decode works

**Platform Check (5 minutes):**
- [ ] Send test payload to yourself via target platform
- [ ] Receive and verify decode
- [ ] Check loss rate is under 20%

**Content Check (3 minutes):**
- [ ] Encode your actual content
- [ ] Verify length is under platform max (see `platform-standard.html`)
- [ ] Test decode renders correctly

---

## LOGGING TEMPLATE

When you find an issue, log it like this:

```
ISSUE ID: [DATE]-[NUMBER]
Type: [Discrete Deliverability / Continuous Exploration]
Test: [Which test from above]
Platform: [WhatsApp/iMessage/SMS/etc]
Device: [iPhone 15 / Android / etc]

What Happened:
[Describe the problem]

Expected:
[What should have happened]

Actual:
[What actually happened]

Loss Rate: [X%]
Decodable: [YES/NO]

Next Steps:
[What test to run next to diagnose]
```

Example:
```
ISSUE ID: 2026-03-31-001
Type: Discrete Deliverability
Test: 1.2 Cross-Device
Platform: WhatsApp
Device: iPhone 15 Pro

What Happened: Sent emoji, received shorter string, decode produced partial HTML

Expected: Full HTML recovered

Actual: Only first 200 chars decoded, rest was garbled

Loss Rate: 45%
Decodable: PARTIAL

Next Steps: Run Test 2.2 (Carrier Testing) to see which carriers were stripped
```

---

## CURRENT KNOWN ISSUES

| Issue | Status | Next Test |
|-------|--------|-----------|
| WhatsApp strips ~13% of carriers | CONFIRMED | Test 2.1 to track variance |
| iMessage strips WJ and CGJ | CONFIRMED | Test 2.2 to verify pattern |
| Gmail strips ALL invisible | CONFIRMED | Use alternative encoding |
| Android SMS variable | UNCONFIRMED | Need more Test 1.2 runs |

---

## QUICK START: YOUR NEXT 3 TESTS

**Right Now (5 min):**
1. Run Test 1.1 - verify roundtrip works on your computer
2. Run Test 1.2 - verify WhatsApp transmission (you already did this!)
3. Run Test 2.2 - test individual carriers on WhatsApp

**This Week:**
- Run Test 1.3 with encryption
- Run Test 1.4 with resume template
- Log 3+ Test 1.2 runs at different times of day

---

## SUMMARY

**Discrete Deliverability** = "Does it work?" → Clear YES/NO
- Use when verifying features work
- Use before demos or releases
- Use when debugging specific failures

**Continuous Exploration** = "How does it behave?" → Logged observations
- Use when gathering platform data
- Use when optimizing encoding
- Use when planning new features

Both workflows feed into each other: Exploration finds issues → Deliverability tests verify fixes.
