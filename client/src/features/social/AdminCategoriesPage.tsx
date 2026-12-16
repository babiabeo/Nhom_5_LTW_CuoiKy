import { useState, type FormEvent } from "react";
import {
  RiPencilLine,
  RiAddLine,
  RiDeleteBinLine,
} from "@remixicon/react";
import { toast } from "@/components/ui/toast";
import { CATEGORIES_API, type Category } from "@/api/category.api";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useFetch } from "@/hooks/useFetch";

function toSlug(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function AdminCategoriesPage() {
  const { data, loading, error, refetch } = useFetch<Category[]>(
    (signal) => CATEGORIES_API.getAll(signal),
    [],
  );

  const categories = data ?? [];

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [description, setDescription] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    slug?: string;
  }>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleting, setDeleting] = useState<Category | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const openCreateDialog = () => {
    setEditing(null);
    setName("");
    setSlug("");
    setSlugEdited(false);
    setDescription("");
    setFieldErrors({});
    setFormError("");
    setFormOpen(true);
  };

  const openEditDialog = (category: Category) => {
    setEditing(category);
    setName(category.name);
    setSlug(category.slug);
    setSlugEdited(true);
    setDescription(category.description ?? "");
    setFieldErrors({});
    setFormError("");
    setFormOpen(true);
  };

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slugEdited) {
      setSlug(toSlug(value));
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");

    const cleanName = name.trim();
    const cleanSlug = toSlug(slug.trim() ? slug : cleanName);
    const nextErrors: { name?: string; slug?: string } = {};

    if (!cleanName) {
      nextErrors.name = "Vui lòng nhập tên danh mục.";
    }
    if (!cleanSlug) {
      nextErrors.slug = "Slug không hợp lệ.";
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: cleanName,
        slug: cleanSlug,
        description: description.trim(),
      };

      if (editing) {
        await CATEGORIES_API.update(editing._id, payload);
        toast.add({
          type: "success",
          description: "Đã cập nhật danh mục.",
        });
      } else {
        await CATEGORIES_API.create(payload);
        toast.add({
          type: "success",
          description: "Đã thêm danh mục.",
        });
      }

      setFormOpen(false);
      refetch();
    } catch (requestError) {
      const message =
        (requestError as { message?: string })?.message ||
        "Không thể lưu danh mục.";
      setFormError(message);
      toast.add({ type: "error", description: message, priority: "high" });
    } finally {
      setSaving(false);
    }
  };

  const openDeleteDialog = (category: Category) => {
    setDeleting(category);
    setDeleteError("");
  };

  const handleConfirmDelete = async () => {
    if (!deleting) {
      return;
    }

    setIsDeleting(true);
    setDeleteError("");
    try {
      await CATEGORIES_API.delete(deleting._id);
      toast.add({
        type: "success",
        description: "Đã xóa danh mục.",
      });
      setDeleting(null);
      refetch();
    } catch (requestError) {
      const message =
        (requestError as { message?: string })?.message ||
        "Không thể xóa danh mục.";
      setDeleteError(message);
      toast.add({ type: "error", description: message, priority: "high" });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-5">
        <div>
          <h1 className="font-heading text-2xl font-bold sm:text-3xl">
            Quản lý danh mục
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {loading ? "Đang tải..." : `${categories.length} danh mục`}
          </p>
        </div>

        <Button type="button" onClick={openCreateDialog}>
          <RiAddLine className="size-4" />
          Thêm danh mục
        </Button>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-4 rounded-lg bg-destructive/5 p-4">
          <p className="text-sm text-destructive">{error}</p>
          <Button variant="secondary" size="sm" onClick={refetch}>
            Thử lại
          </Button>
        </div>
      )}

      <div className="overflow-hidden rounded-xl bg-card border border-border p-3">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tên danh mục</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Mô tả</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4}>Đang tải...</TableCell>
              </TableRow>
            ) : categories.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4}>Chưa có danh mục nào.</TableCell>
              </TableRow>
            ) : (
              categories.map((category) => (
                <TableRow key={category._id}>
                  <TableCell className="font-medium">{category.name}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {category.slug}
                  </TableCell>
                  <TableCell className="max-w-md truncate text-muted-foreground">
                    {category.description || "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        size="icon"
                        onClick={() => openEditDialog(category)}
                      >
                        <RiPencilLine />
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        onClick={() => openDeleteDialog(category)}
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

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Chỉnh sửa danh mục" : "Thêm danh mục mới"}
            </DialogTitle>
            <DialogDescription>
              Nhập thông tin tên, slug và mô tả cho danh mục ăn.
            </DialogDescription>
          </DialogHeader>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-1.5">
              <Label htmlFor="category-name">Tên danh mục</Label>
              <Input
                id="category-name"
                placeholder="Ví dụ: Món nướng"
                value={name}
                onChange={(event) => handleNameChange(event.target.value)}
              />
              {fieldErrors.name && (
                <p className="text-xs text-destructive">{fieldErrors.name}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="category-slug">Slug</Label>
              <Input
                id="category-slug"
                placeholder="mon-nuong"
                value={slug}
                onChange={(event) => {
                  setSlugEdited(true);
                  setSlug(event.target.value);
                }}
              />
              {fieldErrors.slug && (
                <p className="text-xs text-destructive">{fieldErrors.slug}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="category-description">Mô tả</Label>
              <Textarea
                id="category-description"
                placeholder="Mô tả ngắn về danh mục (tùy chọn)"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </div>

            {formError && (
              <p role="alert" className="text-xs text-destructive">
                {formError}
              </p>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="secondary"
                disabled={saving}
                onClick={() => setFormOpen(false)}
              >
                Hủy
              </Button>
              <Button type="submit" disabled={saving}>
                {saving
                  ? "Đang lưu..."
                  : editing
                    ? "Lưu thay đổi"
                    : "Tạo danh mục"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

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
            <DialogTitle>Xác nhận xóa danh mục</DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn xóa danh mục{" "}
              <span className="font-medium text-foreground">
                {deleting?.name}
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
    </section>
  );
}

export { AdminCategoriesPage };
