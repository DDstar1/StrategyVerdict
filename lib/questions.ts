export const questions = [
  { id: "live", label: "Who’s playing now?" },
  { id: "next", label: "Who plays next today?" },
  { id: "results", label: "Who won today?" },
] as const;

export type GoalQuestion = (typeof questions)[number]["id"];
export type GoalAnswer = {
  source: string;
  checked: string;
  rows: { id: string; match: string; detail: string }[];
  partial: boolean;
};
