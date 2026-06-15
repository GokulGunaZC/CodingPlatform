import { createFileRoute, Link, Outlet, useMatch } from "@tanstack/react-router";
import { Header } from "@/components/layout/Header";

const HEADER_HEIGHT = 56;

export const Route = createFileRoute("/_app")({
  component: AppLayout,
});

function AppLayout() {
  const isWorkspace = useMatch({ from: "/_app/problems/$slug", shouldThrow: false });

  return (
    <div className="bg-background" style={{ height: "100dvh", display: "flex", flexDirection: "column" }}>
      <Header />
      {isWorkspace ? (
        <main style={{ flex: 1, height: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          <Outlet />
        </main>
      ) : (
        <>
          <main className="flex-1 overflow-auto">
            <div className="mx-auto max-w-[1400px] px-4 py-6">
              <Outlet />
            </div>
          </main>
          <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground flex-shrink-0">
            Built for coders. <Link to="/" className="hover:text-foreground">codearena</Link>
          </footer>
        </>
      )}
    </div>
  );
}
