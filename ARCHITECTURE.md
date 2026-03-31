# Moji Platform - Technical Architecture & Value Consensus System

## Executive Summary

The Moji Platform is a three-tier steganographic content distribution system that enables:
1. **Board Templates** - Service-based structural IP (non-transferable)
2. **Rights Layer** - Encrypted, auctionable content with smart contract transfers
3. **Threads** - SMS-distributable content packets (resumes, single pages, websites)

## Core Innovation: Steganographic Emoji Encoding

### How It Works
Data is embedded using invisible Unicode carriers between visible emojis:
- **ZWJ** (Zero Width Joiner): `\u200D`
- **ZWNJ** (Zero Width Non-Joiner): `\u200C`
- **VAR0/VAR1** (Variation Selectors): `\uFE0E`, `\uFE0F`
- **WJ** (Word Joiner): `\u2060`
- **CGJ** (Combining Grapheme Joiner): `\u034F`

Each carrier encodes 3 bits. With 8 carriers between visible emojis, each emoji pair carries 24 bits (3 bytes). A 10-emoji sequence can carry ~30 characters of payload.

### Capacity Formula
```
visible_emojis = total_length - invisible_count
total_bits = visible_emojis × 8_carriers × 3_bits
max_chars = total_bits / 16
```

## Three-Tier Architecture

### Tier 1: Board Templates (Service Layer)
- **Purpose**: Structural HTML/CSS frameworks
- **Rights**: Cannot be sold; only services built within them can be monetized
- **Examples**: Resume templates, landing pages, portfolios, invoices
- **Distribution**: Platform-provided, version-controlled

### Tier 2: Rights & Encryption (Auction Layer)
- **Purpose**: Access control and ownership transfer
- **Mechanism**: Smart contract-based 10-second dual-action transfer
- **Payment**: Credits (USD/Bitcoin deposits) with admin fees taken at signing
- **Encryption**: XOR-based with key escrow during transfer window

### Tier 3: Threads (Content Layer)
- **Purpose**: Actual content packets
- **Format**: JSON payload with `{tier, board, rights, key, content, timestamp}`
- **Distribution**: SMS, text, any messaging platform
- **Rendering**: Local compilation without network access

## Smart Contract Transfer Mechanism

### 10-Second Dual-Action Protocol

```solidity
struct TransferSession {
    address seller;
    address buyer;
    bytes32 contentHash;
    bytes32 encryptedKey;
    uint256 price;
    uint256 adminFee;
    uint256 initiatedAt;
    bool sellerConfirmed;
    bool buyerConfirmed;
    bool autoCompleted;
}
```

### Flow
1. **Initiation** - Both parties sign commitments (intent recorded)
2. **Escrow** - Funds pulled from buyer, admin fee deducted
3. **Countdown** - 10-second window opens
4. **Auto-Complete** - If both parties online, transfer executes automatically
5. **Key Release** - Decryption key revealed to buyer upon confirmation

### Failure Modes
- **Network failure**: Queued for retry, no penalty
- **Fraud flag**: Platform pause for human review
- **Double-spend**: Blocked by contract state machine

## Model-Orchestrated Value System

### Value Consensus Algorithm

The platform uses an ensemble of models to determine fair market value:

```python
class ValueConsensus:
    def calculate_value(self, content, encryption_level, market_data):
        # 1. Content Analysis Model
        semantic_value = self.analyze_semantic_density(content)
        uniqueness_score = self.check_vector_db_uniqueness(content)
        
        # 2. Encryption Strength Model
        entropy_score = self.calculate_entropy(encrypted_payload)
        key_strength = self.estimate_brute_force_cost(encryption_level)
        
        # 3. Market Demand Model
        similar_sales = self.query_recent_transactions(content_type)
        demand_curve = self.calculate_demand(content_category)
        
        # 4. Consensus Weighting
        final_value = weighted_average([
            semantic_value * 0.25,
            uniqueness_score * 0.20,
            entropy_score * 0.15,
            key_strength * 0.20,
            market_demand * 0.20
        ])
        
        return final_value
```

### Open-Source Components
- **Encryption Test Suite**: Standardized entropy calculation, key strength estimation
- **Value Oracles**: Community-validated price feeds for content categories
- **Consensus Contracts**: On-chain voting for platform parameter changes

### Closed Components
- **Proprietary Models**: Specific weightings, fraud detection, user behavior analysis
- **Admin Controls**: Fee structures, tier permissions, emergency stops

## Encryption Strength Testing

### Test Categories

#### 1. Entropy Analysis
```javascript
function calculateEntropy(data) {
    const frequency = {};
    for (let char of data) {
        frequency[char] = (frequency[char] || 0) + 1;
    }
    
    let entropy = 0;
    const len = data.length;
    for (let char in frequency) {
        const p = frequency[char] / len;
        entropy -= p * Math.log2(p);
    }
    
    return entropy; // Max 8 for bytes, higher = better
}
```

#### 2. Brute-Force Cost Estimation
```javascript
function estimateBruteForceCost(keyLength, encryptionType) {
    const operations = Math.pow(2, keyLength);
    const secondsAt1GH = operations / 1e9;
    const costPerSecond = 0.001; // AWS spot pricing
    return secondsAt1GH * costPerSecond;
}
```

#### 3. Pattern Resistance
- **Chi-squared test** on output distribution
- **Compression test** (well-encrypted data shouldn't compress further)
- **Visual randomness** for steganographic carriers

### Encryption Tiers
| Tier | Key Length | Estimated Crack Cost | Use Case |
|------|------------|---------------------|----------|
| Public | None | $0 | Open distribution |
| Standard | 64-bit | ~$1,000 | Personal content |
| Premium | 128-bit | ~$1B | Commercial IP |
| Maximum | 256-bit | Astronomical | High-value assets |

## User Role System

### Role Tiers

#### 1. Visitor (No Account)
- Decode public threads
- Preview board templates
- Cannot purchase or sell

#### 2. Creator (Verified)
- Create and encode threads
- Use board templates
- List content for auction
- Deposit credits (USD/Bitcoin)

#### 3. Trader (Active)
- All Creator privileges
- Participate in transfers
- Access value consensus data
- View market analytics

#### 4. Admin (Platform)
- All privileges
- Fraud review and intervention
- Parameter adjustments
- Emergency controls

### Permission Matrix

| Action | Visitor | Creator | Trader | Admin |
|--------|---------|---------|--------|-------|
| Decode public | ✓ | ✓ | ✓ | ✓ |
| Decode private | ✗ | ✗ | ✓ | ✓ |
| Create content | ✗ | ✓ | ✓ | ✓ |
| List for sale | ✗ | ✓ | ✓ | ✓ |
| Purchase | ✗ | ✗ | ✓ | ✓ |
| View analytics | ✗ | ✗ | ✓ | ✓ |
| Admin override | ✗ | ✗ | ✗ | ✓ |

## Vector Database Integration

### Semantic Key Generation

Each field name maps to a deterministic emoji via hash:

```javascript
function generateSemanticKey(fieldName) {
    let hash = 0;
    for (let i = 0; i < fieldName.length; i++) {
        hash = ((hash << 5) - hash) + fieldName.charCodeAt(i);
        hash = hash & hash;
    }
    
    const emojiIndex = Math.abs(hash) % EMOJI_SET.length;
    return {
        emoji: EMOJI_SET[emojiIndex],
        embedding: generateEmbedding(fieldName),
        vector_id: `vec_${hash.toString(16)}`
    };
}
```

### AI Model Connection
- **Retrieval**: Emoji key → vector embedding → nearest neighbors
- **Generation**: Retrieved content + prompt → AI model inference
- **Validation**: Model output compared against original for quality

## Credits & Payment System

### Deposit Flow
1. User deposits USD via Stripe/Bank or Bitcoin on-chain
2. Platform converts to internal credits (1:1 USD peg)
3. Admin fee (configurable, default 5%) taken at transfer time
4. Withdrawals processed in original currency

### Transfer Economics
```
Sale Price: $100
Admin Fee (5%): $5
Seller Receives: $95 (in credits, withdrawable)
Buyer Pays: $100 (from credit balance)
```

### Smart Contract Integration
```solidity
function initiateTransfer(
    address seller,
    bytes32 contentHash,
    uint256 price,
    bytes32 encryptedKey
) external {
    require(creditBalance[msg.sender] >= price, "Insufficient credits");
    
    uint256 adminFee = price * adminFeePercent / 100;
    uint256 sellerProceeds = price - adminFee;
    
    // Lock funds
    creditBalance[msg.sender] -= price;
    
    // Create transfer session
    sessions[contentHash] = TransferSession({
        seller: seller,
        buyer: msg.sender,
        price: price,
        adminFee: adminFee,
        initiatedAt: block.timestamp,
        // ... other fields
    });
    
    emit TransferInitiated(contentHash, seller, msg.sender, price);
}
```

## Security Considerations

### Steganography Detection Resistance
- Carriers are valid Unicode (survives all text processing)
- No statistical anomalies in emoji distribution
- Zero-width characters are invisible in all renderers

### Key Escrow
- Platform holds encrypted key during transfer
- Key revealed only after buyer confirmation
- Seller cannot withdraw after initiation

### Replay Protection
- Each thread has unique timestamp
- Content hash prevents duplicate sales
- Transfer sessions are single-use

## Implementation Roadmap

### Phase 1: Core (Complete)
- ✓ Steganographic encoder/decoder
- ✓ Board template system
- ✓ Local HTML compiler
- ✓ Thread format specification

### Phase 2: Rights (In Progress)
- Smart contract architecture
- Credit/deposit system
- 10-second transfer mechanism
- Basic user roles

### Phase 3: Value (Pending)
- Model-orchestrated valuation
- Encryption test suite
- Consensus oracle deployment
- Open-source framework release

### Phase 4: Scale (Future)
- Multi-chain support
- Decentralized storage layer
- AI model marketplace
- Cross-platform compilers

## API Specification

### Encode Endpoint
```http
POST /api/encode
Content-Type: application/json

{
    "board_template": "resume",
    "content": "<h1>John Doe</h1>...",
    "rights_type": "private",
    "encryption_key": "secret123"
}

Response:
{
    "emoji_thread": "📄\u200D\u200C...",
    "content_hash": "sha256_hash",
    "estimated_value": 45.50,
    "encryption_tier": "standard"
}
```

### Decode Endpoint
```http
POST /api/decode
Content-Type: application/json

{
    "emoji_thread": "📄\u200D\u200C...",
    "decryption_key": "secret123"
}

Response:
{
    "html_output": "<!DOCTYPE html>...",
    "board_used": "resume",
    "rights_status": "valid",
    "rendered_preview_url": "blob:..."
}
```

### Value Assessment
```http
POST /api/value/assess
Content-Type: application/json

{
    "content_sample": "<h1>John Doe</h1>...",
    "encryption_level": "standard",
    "content_type": "resume"
}

Response:
{
    "estimated_value": 45.50,
    "confidence": 0.87,
    "factors": {
        "semantic_density": 0.75,
        "uniqueness": 0.92,
        "encryption_strength": 0.68,
        "market_demand": 0.45
    }
}
```

## Legal & Compliance

### Smart Contract Audit Requirements
- Formal verification of escrow logic
- Penetration testing of key management
- Economic modeling of incentive alignment

### Content Rights
- Platform is neutral infrastructure
- Sellers warrant they own distribution rights
- Automated DMCA takedown for flagged content
- Immutable audit trail for disputes

### Tax & Reporting
- Transaction records exportable (CSV, PDF)
- Cost basis tracking for capital gains
- Optional KYC for high-volume traders
- Privacy-preserving zero-knowledge options

## Conclusion

The Moji Platform creates a new primitive: **self-contained, transferable content rights** that can move through any text-based channel while maintaining cryptographic protection and verifiable ownership. The three-tier architecture separates structure from rights from content, enabling a marketplace for information that functions like a physical goods market but with the instantaneity of digital transfer.

Key innovations:
1. **Steganographic portability** - Works in SMS, email, chat, social media
2. **Local compilation** - No network required to render acquired content
3. **Dual-action security** - 10-second window eliminates counterparty risk
4. **Open-source valuation** - Transparent, community-validated pricing
5. **Rights tokenization** - Information becomes a tradable asset class

---

*Document Version: 1.0*
*Last Updated: March 31, 2026*
*Architecture Status: Core Complete, Value System In Development*
