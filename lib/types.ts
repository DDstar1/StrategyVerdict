export type TeamSnapshot = {
  id: string;
  name: string;
  abbreviation: string;
  logo?: string;
  form: string;
  record?: string;
};

export type Fixture = {
  id: string;
  league: string;
  leagueName: string;
  date: string;
  status: "pre" | "in" | "post";
  venue?: string;
  home: TeamSnapshot;
  away: TeamSnapshot;
};

export type AnalystId = "gerard" | "tasha" | "bob";

export type Verdict = {
  analyst: AnalystId;
  analystName: string;
  style: string;
  market: "Double Chance" | "Result Lean";
  pick: string;
  confidence: number;
  reasons: string[];
  warning?: string;
};

export type SlipPick = {
  fixtureId: string;
  match: string;
  verdict: Verdict;
};

export type GeneratedSlip = {
  picks: SlipPick[];
  estimatedCombinedConfidence: number;
};
