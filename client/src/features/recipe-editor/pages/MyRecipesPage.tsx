import { useEffect, useState } from "react";
import { Link } from "react-router";
import { RiAddLine } from "@remixicon/react";
import { toast } from "@/components/ui/toast";
import { RECIPES_API } from "@/api/recipe.api";
import { EmptyState } from "@/components/shared/EmptyState";
import { RecipeCard } from "@/components/shared/RecipeCard";
import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { useFetch } from "@/hooks/useFetch";
import { RecipeGridSkeleton } from "@/components/shared/RecipeGridSekeleton";

type StatusFilter = "all" | "pending" | "approved" | "rejected";

export function MyRecipesPage() {
  const { user } = useAuth();

  const [status, setStatus] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data, loading, error, refetch } = useFetch(
    (signal) =>
      RECIPES_API.getAll(
        {
          author: user!._id,
          status,
          page,
          limit: 9,
        },
        signal,
      ),
    [user?._id, status, page],
    { enabled: Boolean(user?._id) },
  );

  useEffect(() => {
    if (error) {
      toast.add({ type: "error", description: error, priority: "high" });
    }
  }, [error]);

  const recipes = data?.recipes ?? [];
  const totalPages = Math.max(1, data?.pagination.totalPages ?? 1);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await RECIPES_API.delete(id);
      toast.add({
        type: "success",
        description: "Đã xóa công thức.",
      });
      if (recipes.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        refetch();
      }
    } catch (requestError) {
      toast.add({
        type: "error",
        description:
          (requestError as { message?: string })?.message ||
          "Không thể xóa công thức.",
        priority: "high",
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold sm:text-3xl">
            Công thức của tôi
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {loading ? "Đang tải công thức..." : `${recipes.length} công thức`}
          </p>
        </div>

        <Button nativeButton={false} render={<Link to="/recipes/new" />}>
          <RiAddLine />
          Tạo công thức
        </Button>
      </div>

      <Tabs
        value={status}
        onValueChange={(value) => {
          setStatus(value as StatusFilter);
          setPage(1);
        }}
      >
        <TabsList>
          <TabsTrigger value="all">Tất cả</TabsTrigger>
          <TabsTrigger value="pending">Chờ duyệt</TabsTrigger>
          <TabsTrigger value="approved">Đã duyệt</TabsTrigger>
          <TabsTrigger value="rejected">Từ chối</TabsTrigger>
        </TabsList>
      </Tabs>

      {loading ? (
        <RecipeGridSkeleton />
      ) : recipes.length === 0 ? (
        <EmptyState
          title="Không có công thức nào"
          description="Bạn không có công thức nào trong mục này."
        />
      ) : (
        <>
          <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {recipes.map((recipe) => (
              <div key={recipe._id} className="flex flex-col gap-2">
                <RecipeCard
                  recipe={recipe}
                  optionDeleteHandle={{
                    deletingId,
                    handleDelete,
                  }}
                  showStatus
                />
              </div>
            ))}
          </div>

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
                    if (page > 1) setPage((prev) => prev - 1);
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
                    if (page < totalPages) setPage((prev) => prev + 1);
                  }}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </>
      )}
    </section>
  );
}
