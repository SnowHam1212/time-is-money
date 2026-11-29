import { Redirect } from "expo-router";
import { useSession } from "../lib/session";

export default function Index() {
  const { consented } = useSession();
  return <Redirect href={consented ? "/(tabs)/consult" : "/consent"} />;
}
