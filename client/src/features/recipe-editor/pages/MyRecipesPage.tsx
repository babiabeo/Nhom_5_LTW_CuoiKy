import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { RECIPES_API, type RecipeSummary } from "@/api/recipe.api";
import { EmptyState } from "@/components/shared/EmptyState";
import { RecipeCard } from "@/components/shared/RecipeCard";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";

type StatusFilter = "all" | "pending" | "approved" | "rejected";

export function MyRecipesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [recipes, setRecipes] = useState<RecipeSummary[]>([]);
  const [status, setStatus] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user?._id) return;
    const controller = new AbortController();
    setLoading(true);

    RECIPES_API.getAll(
      {
        author: user._id,
        status,
        page,
        limit: 9,
      },
      controller.signal,
    )
      .then((res) => {
        setRecipes(res.recipes);
        setTotalPages(Math.max(1, res.pagination.totalPages));
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          toast.error(
            (requestError as { message?: string })?.message ||
              "Không thể tải danh sách công thức của bạn.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [user?._id, status, page, refresh]);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await RECIPES_API.delete(id);
      toast.success("Đã xóa công thức.");
      if (recipes.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        setRefresh((prev) => prev + 1);
      }
    } catch (requestError) {
      toast.error(
        (requestError as { message?: string })?.message ||
          "Không thể xóa công thức.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold">
            Công thức của tôi
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Quản lý các công thức bạn đã đăng và theo dõi trạng thái duyệt.
          </p>
        </div>

        <Button nativeButton={false} render={<Link to="/recipes/new" />}>
          <PlusIcon />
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
        <p className="text-sm text-muted-foreground">Đang tải công thức...</p>
      ) : recipes.length === 0 ? (
        <EmptyState
          title="Chưa có công thức nào"
          description="Bạn chưa có công thức nào trong mục này."
          action={{
            label: "Tạo công thức đầu tiên",
            onClick: () => navigate("/recipes/new"),
          }}
        />
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recipes.map((recipe) => (
              <div key={recipe._id} className="flex flex-col gap-2">
                <Link to={`/recipes/${recipe._id}`} className="flex-1">
                  <RecipeCard recipe={recipe} showStatus />
                </Link>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    nativeButton={false}
                    render={<Link to={`/recipes/${recipe._id}/edit`} />}
                  >
                    <PencilIcon />
                    Chỉnh sửa
                  </Button>

                  <AlertDialog>
                    <AlertDialogTrigger
                      render={
                        <Button
                          variant="destructive"
                          disabled={deletingId === recipe._id}
                        />
                      }
                    >
                      <Trash2Icon />
                      Xóa
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Xóa công thức</AlertDialogTitle>
                        <AlertDialogDescription>
                          Bạn có chắc muốn xóa "{recipe.title}"? Thao tác này
                          không thể hoàn tác.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Hủy</AlertDialogCancel>
                        <AlertDialogAction
                          variant="destructive"
                          onClick={() => void handleDelete(recipe._id)}
                        >
                          Xác nhận xóa
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-sm">
            <span>
              Trang {page} / {totalPages}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((prev) => prev - 1)}
              >
                Trước
              </Button>
              <Button
                variant="outline"
                disabled={page >= totalPages}
                onClick={() => setPage((prev) => prev + 1)}
              >
                Sau
              </Button>
            </div>
          </div>
        </>
      )}
    </main>
  );
}