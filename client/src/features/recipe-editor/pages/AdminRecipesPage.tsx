import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router";
import { CheckIcon, PencilIcon, PlusIcon, Trash2Icon, XIcon } from "lucide-react";
import { toast } from "sonner";
import { CATEGORIES_API, type Category } from "@/api/category.api";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function toSlug(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export function AdminRecipesPage() {
  const [recipes, setRecipes] = useState<RecipeSummary[]>([]);
  const [status, setStatus] = useState<"all" | "pending" | "approved" | "rejected">("pending");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingRecipes, setLoadingRecipes] = useState(true);
  const [refreshRecipes, setRefreshRecipes] = useState(0);

  const [categories, setCategories] = useState<Category[]>([]);
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [savingCat, setSavingCat] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoadingRecipes(true);

    RECIPES_API.getAll(
      {
        search: search.trim() || undefined,
        status,
        page,
        limit: 10,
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
              "Không thể tải danh sách công thức.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadingRecipes(false);
        }
      });

    return () => controller.abort();
  }, [search, status, page, refreshRecipes]);

  const loadCategories = () => {
    CATEGORIES_API.getAll()
      .then(setCategories)
      .catch(() => toast.error("Không thể tải danh mục."));
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleStatusChange = async (
    id: string,
    nextStatus: "approved" | "rejected",
  ) => {
    try {
      await RECIPES_API.updateStatus(id, nextStatus);
      toast.success(
        nextStatus === "approved"
          ? "Đã duyệt công thức."
          : "Đã từ chối công thức.",
      );
      setRefreshRecipes((prev) => prev + 1);
    } catch (requestError) {
      toast.error(
        (requestError as { message?: string })?.message ||
          "Không thể cập nhật trạng thái.",
      );
    }
  };

  const handleDeleteRecipe = async (recipe: RecipeSummary) => {
    if (!window.confirm(`Xóa công thức "${recipe.title}"?`)) return;
    try {
      await RECIPES_API.delete(recipe._id);
      toast.success("Đã xóa công thức.");
      setRefreshRecipes((prev) => prev + 1);
    } catch (requestError) {
      toast.error(
        (requestError as { message?: string })?.message ||
          "Không thể xóa công thức.",
      );
    }
  };

  const resetCategoryForm = () => {
    setEditingCatId(null);
    setCatName("");
    setCatSlug("");
    setCatDesc("");
  };

  const handleSaveCategory = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!catName.trim()) {
      toast.error("Tên danh mục không được để trống.");
      return;
    }

    setSavingCat(true);
    try {
      const payload = {
        name: catName.trim(),
        slug: (catSlug.trim() || toSlug(catName)).toLowerCase(),
        description: catDesc.trim() || undefined,
      };
      if (editingCatId) {
        await CATEGORIES_API.update(editingCatId, payload);
        toast.success("Đã cập nhật danh mục.");
      } else {
        await CATEGORIES_API.create(payload);
        toast.success("Đã tạo danh mục mới.");
      }
      resetCategoryForm();
      loadCategories();
    } catch (requestError) {
      toast.error(
        (requestError as { message?: string })?.message ||
          "Không thể lưu danh mục.",
      );
    } finally {
      setSavingCat(false);
    }
  };

  const handleEditCategory = (cat: Category) => {
    setEditingCatId(cat._id);
    setCatName(cat.name);
    setCatSlug(cat.slug);
    setCatDesc(cat.description ?? "");
  };

  const handleDeleteCategory = async (cat: Category) => {
    if (!window.confirm(`Xóa danh mục "${cat.name}"?`)) return;
    try {
      await CATEGORIES_API.delete(cat._id);
      toast.success("Đã xóa danh mục.");
      if (editingCatId === cat._id) resetCategoryForm();
      loadCategories();
    } catch (requestError) {
      toast.error(
        (requestError as { message?: string })?.message ||
          "Không thể xóa danh mục.",
      );
    }
  };

  return (
    <section className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8">
      <div>
        <h1 className="font-heading text-2xl font-semibold">
          Quản lý công thức & danh mục
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Duyệt công thức do người dùng gửi lên và quản lý danh mục món ăn.
        </p>
      </div>

      <Tabs defaultValue="recipes">
        <TabsList>
          <TabsTrigger value="recipes">Duyệt công thức</TabsTrigger>
          <TabsTrigger value="categories">Danh mục món ăn</TabsTrigger>
        </TabsList>

        <TabsContent value="recipes" className="mt-4 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              placeholder="Tìm theo tên công thức..."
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
                    <TableCell colSpan={5}>Đang tải...</TableCell>
                  </TableRow>
                ) : recipes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5}>Không có công thức phù hợp.</TableCell>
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
                              size="sm"
                              variant="outline"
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
                              size="sm"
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
                            size="icon-sm"
                            variant="ghost"
                            nativeButton={false}
                            render={
                              <Link to={`/recipes/${item._id}/edit`} />
                            }
                          >
                            <PencilIcon />
                          </Button>
                          <Button
                            size="icon-sm"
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
        </TabsContent>

        <TabsContent value="categories" className="mt-4 space-y-6">
          <form
            onSubmit={handleSaveCategory}
            className="grid gap-3 rounded-lg border p-4 sm:grid-cols-[1fr_1fr_1.5fr_auto]"
          >
            <Input
              placeholder="Tên danh mục *"
              value={catName}
              onChange={(event) => {
                setCatName(event.target.value);
                if (!editingCatId) {
                  setCatSlug(toSlug(event.target.value));
                }
              }}
              required
            />
            <Input
              placeholder="Slug (vd: mon-chinh)"
              value={catSlug}
              onChange={(event) => setCatSlug(event.target.value)}
            />
            <Input
              placeholder="Mô tả ngắn"
              value={catDesc}
              onChange={(event) => setCatDesc(event.target.value)}
            />
            <div className="flex gap-2">
              <Button type="submit" disabled={savingCat}>
                <PlusIcon />
                {editingCatId ? "Cập nhật" : "Thêm"}
              </Button>
              {editingCatId && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetCategoryForm}
                >
                  Hủy
                </Button>
              )}
            </div>
          </form>

          <div className="overflow-hidden rounded-lg border">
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
                {categories.map((cat) => (
                  <TableRow key={cat._id}>
                    <TableCell className="font-medium">{cat.name}</TableCell>
                    <TableCell>{cat.slug}</TableCell>
                    <TableCell>{cat.description}</TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex gap-1">
                        <Button
                          size="icon-sm"
                          variant="ghost"
                          onClick={() => handleEditCategory(cat)}
                        >
                          <PencilIcon />
                        </Button>
                        <Button
                          size="icon-sm"
                          variant="destructive"
                          onClick={() => void handleDeleteCategory(cat)}
                        >
                          <Trash2Icon />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </section>
  );
}