import { Provider } from "react-redux";
import { RouterProvider } from "react-router";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { FavoritesProvider } from "@/features/social/FavoritesContext";
import { router } from "@/app/router";
import { store } from "@/app/store";
import { Toaster } from "@/components/ui/sonner";

export default function App() {
  return (
    <Provider store={store}>
      <AuthProvider>
        <ThemeProvider>
          <FavoritesProvider>
            <RouterProvider router={router} />
            <Toaster />
          </FavoritesProvider>
        </ThemeProvider>
      </AuthProvider>
    </Provider>
  );
}
