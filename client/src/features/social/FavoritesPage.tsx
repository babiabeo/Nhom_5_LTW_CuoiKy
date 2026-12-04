import { Link, useNavigate } from "react-router";
import { HeartIcon } from "lucide-react";
import { USERS_API, type Favorite } from "@/api/user.api";
import { EmptyState } from "@/components/shared/EmptyState";
import { RecipeCard } from "@/components/shared/RecipeCard";
import { FavoriteButton } from "@/components/slots/FavoriteButton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useFavorites } from "@/features/social/useFavorites";
import { useFetch } from "@/hooks/useFetch";

function FavoritesPage() {
  const navigate = useNavigate();
  const { isFavorite } = useFavorites();

  const { data, loading, error, refetch } = useFetch<Favorite[]>(
    (signal) => USERS_API.getFavorites(signal),
    [],
  );

  const favorites = (data ?? []).filter((item) => isFavorite(item._id));

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-heading text-2xl font-semibold">
            Công thức yêu thích
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {loading
              ? "Đang tải danh sách yêu thích..."
              : `${favorites.length} công thức đã lưu`}
          </p>
        </div>
      </div>

      {loading && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <Card key={item}>
              <Skeleton className="aspect-4/3 w-full" />
              <CardContent className="space-y-3 py-4">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!loading && error && (
        <Card>
          <CardContent className="flex items-center justify-between gap-4 py-6">
            <p className="text-sm text-destructive">{error}</p>
            <Button variant="outline" onClick={refetch}>
              Thử lại
            </Button>
          </CardContent>
        </Card>
      )}

      {!loading && !error && favorites.length === 0 && (
        <EmptyState
          icon={HeartIcon}
          title="Chưa có công thức yêu thích"
          description="Nhấn biểu tượng trái tim ở công thức bạn thích để lưu lại xem sau."
          action={{
            label: "Khám phá công thức",
            onClick: () => navigate("/recipes"),
          }}
        />
      )}

      {!loading && !error && favorites.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {favorites.map((item) => (
            <div key={item._id} className="relative">
              <Link to={`/recipes/${item._id}`} className="block h-full">
                <RecipeCard
                  recipe={{
                    ...item,
                    description: "",
                    status: "approved",
                  }}
                />
              </Link>
              <FavoriteButton
                recipeId={item._id}
                className="absolute top-3 right-3 z-10"
              />
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

export { FavoritesPage };
