import { useEffect, useState } from "react";
import { Link } from "react-router";
import { CheckIcon, PencilIcon, Trash2Icon, XIcon } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { RECIPES_API, type RecipeSummary } from "@/api/recipe.api";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useFetch } from "@/hooks/useFetch";

export function AdminRecipesPage() {
  const [status, setStatus] = useState<
    "all" | "pending" | "approved" | "rejected"
  >("pending");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const {
    data: recipesData,
    loading: loadingRecipes,
    error: recipesError,
    refetch: refetchRecipes,
  } = useFetch(
    (signal) =>
      RECIPES_API.getAll(
        {
          search: search.trim() || undefined,
          status,
          page,
          limit: 10,
        },
        signal,
      ),
    [search, status, page],
  );

  useEffect(() => {
    if (recipesError) {
      toast.add({
        type: "error",
        description: recipesError,
        priority: "high",
      });
    }
  }, [recipesError]);

  const recipes = recipesData?.recipes ?? [];
  const totalPages = Math.max(1, recipesData?.pagination.totalPages ?? 1);

  const handleStatusChange = async (
    id: string,
    nextStatus: "approved" | "rejected",
  ) => {
    try {
      await RECIPES_API.updateStatus(id, nextStatus);
      toast.add({
        type: "success",
        description:
          nextStatus === "approved"
            ? "Đã duyệt công thức."
            : "Đã từ chối công thức.",
      });
      refetchRecipes();
    } catch (requestError) {
      toast.add({
        type: "error",
        description:
          (requestError as { message?: string })?.message ||
          "Không thể cập nhật trạng thái.",
        priority: "high",
      });
    }
  };

  const handleDeleteRecipe = async (recipe: RecipeSummary) => {
    if (!window.confirm(`Xóa công thức "${recipe.title}"?`)) return;
    try {
      await RECIPES_API.delete(recipe._id);
      toast.add({
        type: "success",
        description: "Đã xóa công thức.",
      });
      refetchRecipes();
    } catch (requestError) {
      toast.add({
        type: "success",
        description:
          (requestError as { message?: string })?.message ||
          "Không thể xóa công thức.",
      });
    }
  };

  return (
    <section className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold sm:text-3xl">
          Quản lý công thức
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Duyệt công thức do người dùng gửi lên và quản lý danh mục món ăn.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          placeholder="Tìm theo tên công thức..."
          className="h-auto"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
        />
        <select
          className="h-8 rounded-md border border-input bg-background px-2 text-sm"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value as typeof status);
            setPage(1);
          }}
        >
          <option value="pending">Chờ duyệt</option>
          <option value="approved">Đã duyệt</option>
          <option value="rejected">Từ chối</option>
          <option value="all">Tất cả trạng thái</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader className="bg-muted">
            <TableRow>
              <TableHead>Tên món</TableHead>
              <TableHead>Danh mục</TableHead>
              <TableHead>Tác giả</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loadingRecipes ? (
              <TableRow>
                <TableCell className="text-center italic" colSpan={5}>
                  Đang tải...
                </TableCell>
              </TableRow>
            ) : recipes.length === 0 ? (
              <TableRow>
                <TableCell className="text-center italic" colSpan={5}>
                  Trống
                </TableCell>
              </TableRow>
            ) : (
              recipes.map((item) => (
                <TableRow key={item._id}>
                  <TableCell className="font-medium">
                    <Link
                      to={`/recipes/${item._id}`}
                      className="hover:underline"
                    >
                      {item.title}
                    </Link>
                  </TableCell>
                  <TableCell>{item.category.name}</TableCell>
                  <TableCell>{item.author.name}</TableCell>
                  <TableCell>
                    <StatusBadge status={item.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-1">
                      {item.status !== "approved" && (
                        <Button
                          onClick={() =>
                            void handleStatusChange(item._id, "approved")
                          }
                        >
                          <CheckIcon />
                          Duyệt
                        </Button>
                      )}
                      {item.status !== "rejected" && (
                        <Button
                          variant="outline"
                          onClick={() =>
                            void handleStatusChange(item._id, "rejected")
                          }
                        >
                          <XIcon />
                          Từ chối
                        </Button>
                      )}
                      <Button
                        size="icon"
                        variant="outline"
                        nativeButton={false}
                        render={<Link to={`/recipes/${item._id}/edit`} />}
                      >
                        <PencilIcon />
                      </Button>
                      <Button
                        size="icon"
                        variant="destructive"
                        onClick={() => void handleDeleteRecipe(item)}
                      >
                        <Trash2Icon />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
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
    </section>
  );
}
