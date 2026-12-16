import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
  RiCalendarLine,
  RiRestaurantLine,
} from "@remixicon/react";
import { RECIPES_API } from "@/api/recipe.api";
import { USERS_API } from "@/api/user.api";
import { EmptyState } from "@/components/shared/EmptyState";
import { RecipeCard } from "@/components/shared/RecipeCard";
import { FavoriteButton } from "@/components/slots/FavoriteButton";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { useFetch } from "@/hooks/useFetch";

function UserProfilePage() {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [pageState, setPageState] = useState({ id, page: 1 });

  const page = pageState.id === id ? pageState.page : 1;

  const {
    data: profile,
    loading: loadingProfile,
    error: profileError,
    refetch: refetchProfile,
  } = useFetch((signal) => USERS_API.getById(id, signal), [id], {
    enabled: Boolean(id),
  });

  const {
    data: recipesData,
    loading: loadingRecipes,
    error: recipesError,
    refetch: refetchRecipes,
  } = useFetch(
    (signal) =>
      RECIPES_API.getAll(
        { author: id, status: "approved", page, limit: 9 },
        signal,
      ),
    [id, page],
    { enabled: Boolean(id) },
  );

  const recipes = recipesData?.recipes ?? [];
  const total = recipesData?.pagination.total ?? 0;
  const totalPages = Math.max(1, recipesData?.pagination.totalPages ?? 1);

  if (loadingProfile) {
    return (
      <section className="space-y-6">
        <Card>
          <CardContent className="flex items-center gap-4 py-6">
            <Skeleton className="size-20 rounded-full sm:size-24" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-44" />
              <Skeleton className="h-4 w-32" />
            </div>
          </CardContent>
        </Card>
      </section>
    );
  }

  if (profileError || !profile) {
    return (
      <section>
        <EmptyState
          title="Không tìm thấy người dùng"
          description={profileError || "Hồ sơ người dùng không tồn tại."}
          action={{
            label: "Quay về trang chủ",
            onClick: () => navigate("/"),
          }}
        />
        <div className="mt-4 flex justify-center">
          <Button variant="secondary" onClick={refetchProfile}>
            Thử lại
          </Button>
        </div>
      </section>
    );
  }

  const initial = profile.name.trim().charAt(0).toUpperCase() || "U";

  return (
    <section className="space-y-6">
      <Card>
        <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar className="size-16 sm:size-20 text-3xl sm:size-24 sm:text-4xl">
              {profile.avatarUrl && (
                <AvatarImage src={profile.avatarUrl} alt="" />
              )}
              <AvatarFallback>{initial}</AvatarFallback>
            </Avatar>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-heading sm:text-lg md:text-xl font-semibold">
                  {profile.name}
                </h1>
                <Badge variant="secondary" className="text-[10px] sm:text-sm">
                  {profile.role === "admin" ? "Quản trị viên" : "Thành viên"}
                </Badge>
              </div>
              <p className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-muted-foreground">
                <RiCalendarLine className="size-3.5" />
                Tham gia từ{" "}
                {new Date(profile.createdAt).toLocaleDateString("vi-VN", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
              <RiRestaurantLine className="size-4" />
              <span>Đã đăng {total} công thức</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <section className="space-y-4">
        <h2 className="font-heading text-xl font-semibold">
          Công thức của {profile.name}
        </h2>

        {loadingRecipes && (
          <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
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

        {!loadingRecipes && recipesError && (
          <Card>
            <CardContent className="flex items-center justify-between gap-4 py-6">
              <p className="text-sm text-destructive">{recipesError}</p>
              <Button variant="secondary" onClick={refetchRecipes}>
                Thử lại
              </Button>
            </CardContent>
          </Card>
        )}

        {!loadingRecipes && !recipesError && recipes.length === 0 && (
          <EmptyState
            icon={RiRestaurantLine}
            title="Chưa có công thức nào"
            description="Người dùng này chưa có công thức công khai nào."
          />
        )}

        {!loadingRecipes && !recipesError && recipes.length > 0 && (
          <>
            <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {recipes.map((recipe) => (
                <div key={recipe._id} className="relative">
                  <Link to={`/recipes/${recipe._id}`} className="block h-full">
                    <RecipeCard recipe={recipe} />
                  </Link>
                  <FavoriteButton
                    recipeId={recipe._id}
                    className="absolute top-3 right-3 z-10"
                  />
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <Pagination className="pt-2">
                <PaginationContent className="w-full justify-between">
                  <PaginationItem>
                    <PaginationPrevious
                      text="Trước"
                      aria-label="Trang trước"
                      aria-disabled={page <= 1}
                      className={
                        page <= 1 ? "pointer-events-none opacity-50" : undefined
                      }
                      onClick={() => {
                        if (page > 1) setPageState({ id, page: page - 1 });
                      }}
                    />
                  </PaginationItem>
                  <PaginationItem>
                    <span className="text-sm" aria-live="polite">
                      Trang {page} / {totalPages}
                    </span>
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationNext
                      text="Sau"
                      aria-label="Trang tiếp theo"
                      aria-disabled={page >= totalPages}
                      className={
                        page >= totalPages
                          ? "pointer-events-none opacity-50"
                          : undefined
                      }
                      onClick={() => {
                        if (page < totalPages)
                          setPageState({ id, page: page + 1 });
                      }}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            )}
          </>
        )}
      </section>
    </section>
  );
}

export { UserProfilePage };
