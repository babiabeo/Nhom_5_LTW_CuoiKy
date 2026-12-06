import { useEffect, useState } from "react";
import type { User } from "@/api/user.api";
import { USERS_API } from "@/api/user.api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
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
import { Trash2Icon } from "lucide-react";

function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<"all" | "user" | "admin">("all");
  const [page, setPage] = useState(1);
  const [deletingId, setDeletingId] = useState<string | null>(null);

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

  const handleDelete = async (target: User) => {
    if (!window.confirm(`Xóa tài khoản ${target.email}?`)) {
      return;
    }

    setDeletingId(target._id);
    try {
      await USERS_API.deleteUser(target._id);
      if (users.length === 1 && page > 1) {
        setPage((current) => current - 1);
      }
      refetch();
      toast.add({
        type: "success",
        description: "Đã xóa tài khoản.",
      });
    } catch (requestError) {
      toast.add({
        type: "error",
        description:
          (requestError as { message?: string })?.message ||
          "Không thể xóa tài khoản.",
        priority: "high",
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold sm:text-3xl">
          Quản lý người dùng
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{total} tài khoản</p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          aria-label="Tìm người dùng"
          className="h-auto"
          placeholder="Tìm theo tên hoặc email"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
        />
        <select
          aria-label="Lọc theo vai trò"
          className="h-8 rounded-md border border-input bg-background px-2 text-sm"
          value={role}
          onChange={(event) => {
            setRole(event.target.value as "all" | "user" | "admin");
            setPage(1);
          }}
        >
          <option value="all">Tất cả vai trò</option>
          <option value="user">Người dùng</option>
          <option value="admin">Quản trị viên</option>
        </select>
      </div>
      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader className="bg-muted">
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
                    <select
                      aria-label={`Vai trò của ${item.email}`}
                      className={`h-7 rounded-md border border-input ${item._id === currentUser?._id ? "text-muted-foreground" : ""} bg-background px-2`}
                      value={item.role}
                      disabled={item._id === currentUser?._id}
                      onChange={(event) => {
                        void handleRoleChange(
                          item,
                          event.target.value as "admin" | "user",
                        );
                      }}
                    >
                      <option value="user">Người dùng</option>
                      <option value="admin">Quản trị viên</option>
                    </select>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="destructive"
                      disabled={
                        deletingId === item._id || item._id === currentUser?._id
                      }
                      onClick={() => void handleDelete(item)}
                    >
                      <Trash2Icon />
                    </Button>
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
            disabled={page <= 1 || loading}
            onClick={() => setPage((current) => current - 1)}
          >
            Trước
          </Button>
          <Button
            variant="outline"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((current) => current + 1)}
          >
            Sau
          </Button>
        </div>
      </div>
    </section>
  );
}

export { AdminUsersPage };
