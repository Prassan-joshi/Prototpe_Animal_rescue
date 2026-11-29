# AI Advisory Integration & Evaluation Guide

## 1. Core Architectural Principle
All AI assistance in Animal Rescue Assistant is strictly **advisory**:
- **Human Confirmation Mandatory**: Coordinators must explicitly click "Accept" or "Override".
- **No Diagnosis**: Never attempts medical diagnosis or drug prescriptions.
- **No Autonomous Action**: Never performs autonomous dispatch or automatic closure.
- **Privacy Preservation**: Citizen names, phone numbers, emails, and exact residential addresses are never sent to external AI APIs.

---

## 2. Pluggable Architecture
The system relies on the `AiSuggestionProvider` interface (`src/lib/ai-provider.ts`):
```typescript
export interface AiSuggestionProvider {
  name: string;
  analyzeCase(input: AiAnalysisInput): Promise<AiSuggestionResult[]>;
  checkDuplicates(newCase, existingCases): Promise<DuplicateMatch[]>;
}
```

### Default Provider
- `OfflineRuleBasedAiProvider`: Fully offline, deterministic keyword and token overlap provider. Requires zero external keys and runs entirely locally.

### Plugging in External Providers (e.g. Gemini API)
1. Add `GEMINI_API_KEY` in `.env`.
2. Implement an adapter implementing `AiSuggestionProvider`.
3. In `analyzeCase()`, invoke Gemini 1.5 / 2.0 with prompt: *"Analyze incident text for wildlife species or urgent trauma. Return JSON with confidence score. Do not provide veterinary prescriptions."*

---

## 3. Evaluation Script
Run the real evaluation benchmark:
```bash
npx tsx scripts/eval-ai.ts
```
The script tests authority referral recommendations across synthetic incident texts without inventing unmeasured metrics.
