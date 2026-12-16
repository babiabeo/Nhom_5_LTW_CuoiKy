import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  RiCheckLine,
  RiPencilLine,
  RiDeleteBinLine,
  RiCloseLine,
} from "@remixicon/react";
import { toast } from "@/components/ui/toast";
import { RECIPES_API, type RecipeSummary } from "@/api/recipe.api";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useFetch } from "@/hooks/useFetch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function AdminRecipesPage() {
  const [status, setStatus] = useState<
    "all" | "pending" | "approved" | "rejected"
  >("pending");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [deleting, setDeleting] = useState<RecipeSummary | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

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

  const openDeleteDialog = (recipe: RecipeSummary) => {
    setDeleting(recipe);
    setDeleteError("");
  };

  const handleConfirmDelete = async () => {
    if (!deleting) {
      return;
    }

    setIsDeleting(true);
    setDeleteError("");
    try {
      await RECIPES_API.delete(deleting._id);
      toast.add({
        type: "success",
        description: "Đã xóa công thức.",
      });
      setDeleting(null);
      refetchRecipes();
    } catch (requestError) {
      const message =
        (requestError as { message?: string })?.message ||
        "Không thể xóa công thức.";
      setDeleteError(message);
      toast.add({ type: "error", description: message, priority: "high" });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section className="space-y-6">
      <div className="border-b border-border pb-5">
        <h1 className="font-heading text-2xl font-bold sm:text-3xl">
          Quản lý công thức
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Duyệt công thức do người dùng gửi lên và quản lý danh mục món ăn.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:p-6">
        <Input
          placeholder="Tìm theo tên công thức..."
          className="h-8 w-full min-w-0 text-sm sm:h-9 sm:flex-1 sm:text-base"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
        />
        <NativeSelect
          aria-label="Lọc theo trạng thái"
          className="w-full min-w-[160px] sm:w-fit [&>select]:text-xs sm:[&>select]:text-sm"
          size="sm"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value as typeof status);
            setPage(1);
          }}
        >
          <NativeSelectOption value="pending">Chờ duyệt</NativeSelectOption>
          <NativeSelectOption value="approved">Đã duyệt</NativeSelectOption>
          <NativeSelectOption value="rejected">Từ chối</NativeSelectOption>
          <NativeSelectOption value="all">Tất cả trạng thái</NativeSelectOption>
        </NativeSelect>
      </div>

      <div className="overflow-hidden rounded-xl bg-card border border-border p-3">
        <Table>
          <TableHeader>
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
                          <RiCheckLine />
                          Duyệt
                        </Button>
                      )}
                      {item.status !== "rejected" && (
                        <Button
                          variant="secondary"
                          onClick={() =>
                            void handleStatusChange(item._id, "rejected")
                          }
                        >
                          <RiCloseLine />
                          Từ chối
                        </Button>
                      )}
                      <Button
                        size="icon"
                        variant="secondary"
                        nativeButton={false}
                        render={<Link to={`/recipes/${item._id}/edit`} />}
                      >
                        <RiPencilLine />
                      </Button>
                      <Button
                        size="icon"
                        variant="destructive"
                        onClick={() => openDeleteDialog(item)}
                      >
                        <RiDeleteBinLine />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) {
            setDeleting(null);
            setDeleteError("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xác nhận xóa công thức</DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn xóa công thức{" "}
              <span className="font-medium text-foreground">
                {deleting?.title}
              </span>
              ?
            </DialogDescription>
          </DialogHeader>

          {deleteError && (
            <p
              role="alert"
              className="rounded-md   bg-destructive/10 p-3 text-xs text-destructive"
            >
              {deleteError}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="secondary"
              disabled={isDeleting}
              onClick={() => {
                setDeleting(null);
                setDeleteError("");
              }}
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isDeleting}
              onClick={() => void handleConfirmDelete()}
            >
              {isDeleting ? "Đang xóa..." : "Xóa"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
    </section>
  );
}
