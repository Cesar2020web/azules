import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import AnimalesPage from "./pages/AnimalesPage";
import ColoresPage from "./pages/ColoresPage";
import HomePage from "./pages/HomePage";
import LetrasPage from "./pages/LetrasPage";
import PalabrasPage from "./pages/PalabrasPage";
import TrazarPage from "./pages/TrazarPage";

const queryClient = new QueryClient();

const rootRoute = createRootRoute({
  component: () => (
    <>
      <Outlet />
      <Toaster />
    </>
  ),
});

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});

const coloresRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/colores",
  component: ColoresPage,
});

const letrasRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/letras",
  component: LetrasPage,
});

const palabrasRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/palabras",
  component: PalabrasPage,
});

const animalesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/animales",
  component: AnimalesPage,
});

const trazarRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/trazar",
  component: TrazarPage,
});

const routeTree = rootRoute.addChildren([
  homeRoute,
  coloresRoute,
  letrasRoute,
  palabrasRoute,
  animalesRoute,
  trazarRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
