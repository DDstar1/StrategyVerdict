import { getFixtures } from "@/lib/espn";
import Dashboard from "./dashboard";

export async function Screen({ chat = false, profile = "", match = "" }) {
  const fixtures = chat
    ? await getFixtures("eng.1")
        .then((list) => list.filter((f) => Date.parse(f.date) > Date.now()))
        .catch(() => null)
    : [];
  return (
    <Dashboard
      fixtures={fixtures}
      chat={chat}
      profile={profile}
      match={match}
    />
  );
}
