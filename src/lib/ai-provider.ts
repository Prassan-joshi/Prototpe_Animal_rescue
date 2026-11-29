export interface AiAnalysisInput {
  category: string;
  description: string;
  locationText: string;
  urgencyHints: string[];
}

export interface AiSuggestionResult {
  type: "CATEGORY_CLASSIFICATION" | "DUPLICATE_DETECTION" | "REFERRAL_RECOMMENDATION";
  payload: Record<string, any>;
  confidence: number;
  provider: string;
}

export interface AiSuggestionProvider {
  name: string;
  analyzeCase(input: AiAnalysisInput): Promise<AiSuggestionResult[]>;
  checkDuplicates(
    newCase: { category: string; description: string; locationText: string },
    existingCases: Array<{ caseId: string; category: string; description: string; locationText: string; createdAt: Date }>
  ): Promise<Array<{ caseId: string; similarity: number; reason: string }>>;
}

/**
 * Offline rule-based stub implementing AiSuggestionProvider.
 * Requires NO external API keys and does not leak private details.
 */
export class OfflineRuleBasedAiProvider implements AiSuggestionProvider {
  name = "rule-based-offline";

  async analyzeCase(input: AiAnalysisInput): Promise<AiSuggestionResult[]> {
    const suggestions: AiSuggestionResult[] = [];
    const text = (input.description + " " + input.locationText).toLowerCase();

    // 1. Referral recommendation for dangerous situations, wildlife, rabies, or cruelty
    const wildlifeKeywords = ["snake", "monkey", "leopard", "deer", "eagle", "owl", "kite", "peacock", "bat", "wild"];
    const rabiesKeywords = ["rabies", "foaming", "frothing", "unprovoked bite", "hydrophobia", "excessive drool"];
    const crueltyKeywords = ["beaten", "poisoned", "tied up", "acid", "burned", "shot", "cruelty", "tortured"];
    const severeInjuryKeywords = ["maggots", "fracture", "hit and run", "severe bleeding", "spine", "run over by car", "truck"];

    const hasWildlife = wildlifeKeywords.some((w) => text.includes(w)) || input.category === "wildlife";
    const hasRabies = rabiesKeywords.some((r) => text.includes(r));
    const hasCruelty = crueltyKeywords.some((c) => text.includes(c));
    const hasSevereInjury = severeInjuryKeywords.some((s) => text.includes(s));

    if (hasWildlife) {
      suggestions.push({
        type: "REFERRAL_RECOMMENDATION",
        payload: {
          recommendedAction: "REFER_TO_AUTHORITY",
          authorityType: "Forest Department / ResQ Wildlife Transit Centre",
          reason: "Wildlife species detected in report. Handling requires forest authority clearance under Wildlife Protection Act 1972.",
          safetyWarning: "Do not touch or approach wildlife. Maintain safe perimeter.",
        },
        confidence: 0.92,
        provider: this.name,
      });
    } else if (hasRabies) {
      suggestions.push({
        type: "REFERRAL_RECOMMENDATION",
        payload: {
          recommendedAction: "ISOLATION_AND_VET_AUTHORITY",
          authorityType: "Municipal Corporation Veterinary Department",
          reason: "Symptoms reported resemble suspected rabies / neuro signs. Quarantine protocols required under PCA Act 1960.",
          safetyWarning: "Extreme bite risk. Do not attempt unassisted handling.",
        },
        confidence: 0.85,
        provider: this.name,
      });
    } else if (hasCruelty) {
      suggestions.push({
        type: "REFERRAL_RECOMMENDATION",
        payload: {
          recommendedAction: "LEGAL_INSPECTION_AND_TREATMENT",
          authorityType: "SPCA / Animal Welfare Officer / Police",
          reason: "Suspected intentional cruelty or poisoning detected. May require police complaint / post-mortem / medical evidence.",
        },
        confidence: 0.80,
        provider: this.name,
      });
    } else if (hasSevereInjury) {
      suggestions.push({
        type: "REFERRAL_RECOMMENDATION",
        payload: {
          recommendedAction: "PRIORITIZE_AMBULANCE",
          urgencyRecommendation: "HIGH",
          reason: "Severe trauma or mobility compromise detected. Requires specialized transport or field triage.",
        },
        confidence: 0.88,
        provider: this.name,
      });
    }

    return suggestions;
  }

  async checkDuplicates(
    newCase: { category: string; description: string; locationText: string },
    existingCases: Array<{ caseId: string; category: string; description: string; locationText: string; createdAt: Date }>
  ): Promise<Array<{ caseId: string; similarity: number; reason: string }>> {
    const duplicates: Array<{ caseId: string; similarity: number; reason: string }> = [];

    const newLocWords = new Set(newCase.locationText.toLowerCase().split(/\W+/).filter((w) => w.length > 2));
    const newDescWords = new Set(newCase.description.toLowerCase().split(/\W+/).filter((w) => w.length > 3));

    for (const existing of existingCases) {
      // Must be same category or one unknown
      if (existing.category !== newCase.category && existing.category !== "unknown" && newCase.category !== "unknown") {
        continue;
      }

      // Check location overlap
      const existingLocWords = existing.locationText.toLowerCase().split(/\W+/).filter((w) => w.length > 2);
      let locOverlap = 0;
      for (const w of existingLocWords) {
        if (newLocWords.has(w)) locOverlap++;
      }

      // Check description overlap
      const existingDescWords = existing.description.toLowerCase().split(/\W+/).filter((w) => w.length > 3);
      let descOverlap = 0;
      for (const w of existingDescWords) {
        if (newDescWords.has(w)) descOverlap++;
      }

      const locScore = existingLocWords.length > 0 ? locOverlap / Math.max(existingLocWords.length, newLocWords.size) : 0;
      const descScore = existingDescWords.length > 0 ? descOverlap / Math.max(existingDescWords.length, newDescWords.size) : 0;

      const combinedScore = locScore * 0.7 + descScore * 0.3;

      if (combinedScore >= 0.4 || (locOverlap >= 2 && newCase.category === existing.category)) {
        duplicates.push({
          caseId: existing.caseId,
          similarity: Math.min(Math.round(combinedScore * 100) / 100, 0.99),
          reason: `Matching location keyword overlap (${locOverlap} tokens) and same animal category (${newCase.category}).`,
        });
      }
    }

    return duplicates.sort((a, b) => b.similarity - a.similarity);
  }
}

export const aiProvider = new OfflineRuleBasedAiProvider();
