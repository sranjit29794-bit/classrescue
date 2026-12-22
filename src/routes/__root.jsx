import { Outlet, createRootRoute } from "@tanstack/react-router";
import { DefaultCatchBoundary } from "@/components/DefaultCatchBoundary";
import { NotFound } from "@/components/NotFound";
import { Toaster } from "@/components/ui/sonner";
import { StoreProvider } from "@/store/ClassRescueContext";
import Layout from "@/components/Layout";

export const Route = createRootRoute({
  errorComponent: DefaultCatchBoundary,
  notFoundComponent: () => <NotFound />,
  component: RootComponent,
});

function RootComponent() {
  return (
    <StoreProvider>
      <Layout>
        <Outlet />
      </Layout>
      <Toaster />
    </StoreProvider>
  );
}
