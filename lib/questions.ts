export const questions = [
  { id: "live", label: "Who’s playing now?" },
  { id: "next", label: "Who plays next today?" },
  { id: "results", label: "Show today’s final scores" },
  { id: "today", label: "Show all matches today" },
  { id: "tomorrow", label: "Who plays tomorrow?" },
  { id: "yesterday", label: "Show yesterday’s results" },
  { id: "draws", label: "Which games ended in a draw today?" },
  { id: "goals", label: "Which finished games had 3+ goals today?" },
] as const;

export type GoalQuestion = (typeof questions)[number]["id"];
export type GoalAnswer = {
  source: string;
  checked: string;
  rows: { id: string; match: string; detail: string }[];
  partial: boolean;
};
