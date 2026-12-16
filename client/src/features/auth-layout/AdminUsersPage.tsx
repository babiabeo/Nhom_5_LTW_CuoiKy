import { useEffect, useState, type FormEvent } from "react";
import type { User } from "@/api/user.api";
import { USERS_API } from "@/api/user.api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { toast } from "@/components/ui/toast";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/contexts/AuthContext";
import { useFetch } from "@/hooks/useFetch";
import { RiDeleteBinLine } from "@remixicon/react";

function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<"all" | "user" | "admin">("all");
  const [page, setPage] = useState(1);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState("");

  const { data, loading, error, refetch } = useFetch(
    (signal) =>
      USERS_API.getAll(
        {
          search: search.trim() || undefined,
          role: role === "all" ? undefined : role,
          page,
          limit: 10,
        },
        signal,
      ),
    [search, role, page],
  );
  const users = data?.users ?? [];
  const totalPages = Math.max(1, data?.pagination.totalPages ?? 1);
  const total = data?.pagination.total ?? 0;

  useEffect(() => {
    if (error)
      toast.add({ type: "error", description: error, priority: "high" });
  }, [error]);

  const handleRoleChange = async (target: User, nextRole: "admin" | "user") => {
    try {
      await USERS_API.updateRole(target._id, nextRole);
      refetch();
    } catch (requestError) {
      toast.add({
        type: "error",
        description:
          (requestError as { message?: string })?.message ||
          "Không thể cập nhật vai trò.",
        priority: "high",
      });
    }
  };

  const handleDelete = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!deleteTarget) {
      return;
    }
    if (!deletePassword) {
      setDeleteError("Nhập mật khẩu admin để xác nhận.");
      return;
    }

    setDeletingId(deleteTarget._id);
    setDeleteError("");
    try {
      await USERS_API.deleteUser(deleteTarget._id, deletePassword);
      if (users.length === 1 && page > 1) {
        setPage((current) => current - 1);
      }
      refetch();
      setDeleteTarget(null);
      setDeletePassword("");
      toast.add({
        type: "success",
        description: "Đã xóa tài khoản.",
      });
    } catch (requestError) {
      setDeleteError(
        (requestError as { message?: string })?.message ||
          "Không thể xóa tài khoản.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  const closeDeleteDialog = () => {
    if (deletingId) return;
    setDeleteTarget(null);
    setDeletePassword("");
    setDeleteError("");
  };

  return (
    <section className="space-y-6">
      <div className="border-b border-border pb-5">
        <h1 className="font-heading text-2xl font-bold sm:text-3xl">
          Quản lý người dùng
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{total} tài khoản</p>
      </div>
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:p-6">
        <Input
          aria-label="Tìm người dùng"
          className="h-8 w-full min-w-0 text-sm sm:h-9 sm:flex-1 sm:text-base"
          placeholder="Tìm theo tên hoặc email"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
        />
        <NativeSelect
          aria-label="Lọc theo vai trò"
          className="w-full min-w-[130px] sm:w-fit [&>select]:text-xs sm:[&>select]:text-sm"
          size="sm"
          value={role}
          onChange={(event) => {
            setRole(event.target.value as "all" | "user" | "admin");
            setPage(1);
          }}
        >
          <NativeSelectOption value="all">Tất cả vai trò</NativeSelectOption>
          <NativeSelectOption value="user">Người dùng</NativeSelectOption>
          <NativeSelectOption value="admin">Quản trị viên</NativeSelectOption>
        </NativeSelect>
      </div>
      <div className="overflow-hidden rounded-xl bg-card border border-border p-4 md:p-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tên</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Vai trò</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4}>Đang tải...</TableCell>
              </TableRow>
            ) : users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4}>Không có người dùng phù hợp.</TableCell>
              </TableRow>
            ) : (
              users.map((item) => (
                <TableRow key={item._id}>
                  <TableCell>{item.name}</TableCell>
                  <TableCell>{item.email}</TableCell>
                  <TableCell>
                    <NativeSelect
                      aria-label={`Vai trò của ${item.email}`}
                      className={`w-full min-w-[140px] ${item._id === currentUser?._id ? "text-muted-foreground" : ""}`}
                      size="sm"
                      value={item.role}
                      disabled={item._id === currentUser?._id}
                      onChange={(event) => {
                        void handleRoleChange(
                          item,
                          event.target.value as "admin" | "user",
                        );
                      }}
                    >
                      <NativeSelectOption value="user">
                        Người dùng
                      </NativeSelectOption>
                      <NativeSelectOption value="admin">
                        Quản trị viên
                      </NativeSelectOption>
                    </NativeSelect>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="destructive"
                      disabled={
                        deletingId === item._id || item._id === currentUser?._id
                      }
                      aria-label={`Xóa tài khoản ${item.email}`}
                      onClick={() => {
                        setDeleteTarget(item);
                        setDeletePassword("");
                        setDeleteError("");
                      }}
                    >
                      <RiDeleteBinLine size={24} />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      <Pagination className="pt-2">
        <PaginationContent className="w-full justify-between">
          <PaginationItem>
            <PaginationPrevious
              text="Trước"
              aria-label="Trang trước"
              aria-disabled={page <= 1 || loading}
              className={
                page <= 1 || loading
                  ? "pointer-events-none opacity-50"
                  : undefined
              }
              onClick={() => {
                if (page > 1 && !loading) setPage((current) => current - 1);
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
              aria-disabled={page >= totalPages || loading}
              className={
                page >= totalPages || loading
                  ? "pointer-events-none opacity-50"
                  : undefined
              }
              onClick={() => {
                if (page < totalPages && !loading)
                  setPage((current) => current + 1);
              }}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) closeDeleteDialog();
        }}
      >
        <DialogContent showCloseButton={!deletingId}>
          <form className="space-y-6" onSubmit={handleDelete}>
            <DialogHeader>
              <DialogTitle>Xác nhận xóa tài khoản</DialogTitle>
              <DialogDescription>
                Tài khoản {deleteTarget?.email} và dữ liệu liên quan sẽ bị xóa
                vĩnh viễn. Nhập mật khẩu admin của bạn để tiếp tục.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              <Label htmlFor="delete-user-password">Mật khẩu của bạn</Label>
              <Input
                id="delete-user-password"
                type="password"
                autoComplete="current-password"
                required
                value={deletePassword}
                disabled={Boolean(deletingId)}
                onChange={(event) => {
                  setDeletePassword(event.target.value);
                  setDeleteError("");
                }}
              />
            </div>
            {deleteError && (
              <p role="alert" className="text-sm text-destructive">
                {deleteError}
              </p>
            )}
            <DialogFooter>
              <DialogClose
                render={
                  <Button
                    type="button"
                    variant="outline"
                    disabled={Boolean(deletingId)}
                  />
                }
              >
                Hủy
              </DialogClose>
              <Button
                type="submit"
                variant="destructive"
                disabled={Boolean(deletingId)}
              >
                {deletingId ? "Đang xóa..." : "Xóa tài khoản"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}

export { AdminUsersPage };
