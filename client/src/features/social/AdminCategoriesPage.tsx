import { useState, type FormEvent } from "react";
import { PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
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
      nextErrors.name = "Vui lòng nhập tên loại món.";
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
        toast.success("Đã cập nhật loại món.");
      } else {
        await CATEGORIES_API.create(payload);
        toast.success("Đã thêm loại món.");
      }

      setFormOpen(false);
      refetch();
    } catch (requestError) {
      const message =
        (requestError as { message?: string })?.message ||
        "Không thể lưu loại món.";
      setFormError(message);
      toast.error(message);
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
      toast.success("Đã xóa loại món.");
      setDeleting(null);
      refetch();
    } catch (requestError) {
      const message =
        (requestError as { message?: string })?.message ||
        "Không thể xóa loại món.";
      setDeleteError(message);
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold">
            Quản lý loại món
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {loading ? "Đang tải..." : `${categories.length} loại món`}
          </p>
        </div>

        <Button type="button" onClick={openCreateDialog}>
          <PlusIcon className="size-4" />
          Thêm loại món
        </Button>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-4 rounded-lg border border-destructive/30 bg-destructive/5 p-4">
          <p className="text-sm text-destructive">{error}</p>
          <Button variant="outline" size="sm" onClick={refetch}>
            Thử lại
          </Button>
        </div>
      )}

      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tên loại món</TableHead>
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
                <TableCell colSpan={4}>Chưa có loại món nào.</TableCell>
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
                        variant="outline"
                        size="sm"
                        onClick={() => openEditDialog(category)}
                      >
                        <PencilIcon className="size-3.5" />
                        Sửa
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => openDeleteDialog(category)}
                      >
                        <Trash2Icon className="size-3.5" />
                        Xóa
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
              {editing ? "Chỉnh sửa loại món" : "Thêm loại món mới"}
            </DialogTitle>
            <DialogDescription>
              Nhập thông tin tên, slug và mô tả cho loại món ăn.
            </DialogDescription>
          </DialogHeader>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-1.5">
              <Label htmlFor="category-name">Tên loại món</Label>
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
                placeholder="Mô tả ngắn về loại món (tùy chọn)"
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
                variant="outline"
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
                    : "Tạo loại món"}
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
            <DialogTitle>Xác nhận xóa loại món</DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn xóa loại món{" "}
              <span className="font-medium text-foreground">
                {deleting?.name}
              </span>
              ?
            </DialogDescription>
          </DialogHeader>

          {deleteError && (
            <p
              role="alert"
              className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
            >
              {deleteError}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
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
    </main>
  );
}

export { AdminCategoriesPage };
