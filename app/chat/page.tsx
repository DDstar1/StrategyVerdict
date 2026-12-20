import { Screen } from "../screen";
export default async function Chat({
  searchParams,
}: {
  searchParams: Promise<{ analyst?: string; match?: string }>;
}) {
  const { analyst, match } = await searchParams;
  return <Screen chat profile={analyst} match={match} />;
}
