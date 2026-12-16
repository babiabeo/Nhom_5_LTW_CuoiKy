import { Provider } from "react-redux";
import { RouterProvider } from "react-router";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { FavoritesProvider } from "@/features/social/FavoritesContext";
import { router } from "@/app/router";
import { store } from "@/app/store";
import { Toaster } from "@/components/ui/toast";

export default function App() {
  return (
    <Provider store={store}>
      <AuthProvider>
        <ThemeProvider>
          <FavoritesProvider>
            <div className="motion-reduce:[&_*]:animate-none motion-reduce:[&_*]:transition-none motion-reduce:[&_*]:scroll-auto">
              <RouterProvider router={router} />
              <Toaster />
            </div>
          </FavoritesProvider>
        </ThemeProvider>
      </AuthProvider>
    </Provider>
  );
}
