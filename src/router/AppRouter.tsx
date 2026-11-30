import { useRouter } from "./RouterContext";

export function AppRouter() {
  const { activeRoute } = useRouter();
  return <>{activeRoute.element}</>;
}

