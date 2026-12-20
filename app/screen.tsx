import { getFixtures } from "@/lib/espn";
import Dashboard from "./dashboard";

export async function Screen({ chat = false, profile = "", match = "" }) {
  const fixtures = await getFixtures("eng.1").catch(() => null);
  return (
    <Dashboard
      fixtures={fixtures}
      chat={chat}
      profile={profile}
      match={match}
    />
  );
}
