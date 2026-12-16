import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { RiImageLine, RiAddLine, RiDeleteBinLine } from "@remixicon/react";
import { CATEGORIES_API, type Category } from "@/api/category.api";
import type { Ingredient, Recipe, RecipeSummary, Step } from "@/api/recipe.api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

export interface RecipeFormValues {
  title: string;
  description: string;
  cookingTime: number;
  difficulty: RecipeSummary["difficulty"];
  category: string;
  ingredients: Ingredient[];
  steps: Step[];
  image?: File;
}

interface RecipeFormProps {
  initialData?: Recipe;
  submitting: boolean;
  submitLabel: string;
  onSubmit: (values: RecipeFormValues) => Promise<void>;
  onCancel: () => void;
}

const DIFFICULTIES: RecipeSummary["difficulty"][] = ["Dễ", "Trung bình", "Khó"];

export function RecipeForm({
  initialData,
  submitting,
  submitLabel,
  onSubmit,
  onCancel,
}: RecipeFormProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  const [title, setTitle] = useState(initialData?.title ?? "");
  const [description, setDescription] = useState(
    initialData?.description ?? "",
  );
  const [cookingTime, setCookingTime] = useState(
    initialData ? String(initialData.cookingTime) : "30",
  );
  const [difficulty, setDifficulty] = useState<RecipeSummary["difficulty"]>(
    initialData?.difficulty ?? "Dễ",
  );
  const [category, setCategory] = useState(initialData?.category._id ?? "");
  const [ingredients, setIngredients] = useState<Ingredient[]>(
    initialData?.ingredients.length
      ? initialData.ingredients
      : [{ name: "", quantity: 1, unit: "" }],
  );
  const [steps, setSteps] = useState<Step[]>(
    initialData?.steps.length
      ? initialData.steps
      : [{ stepNumber: 1, instruction: "" }],
  );
  const [imageFile, setImageFile] = useState<File | undefined>(undefined);
  const [previewUrl, setPreviewUrl] = useState<string>(
    initialData?.imageUrl ?? "",
  );
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    CATEGORIES_API.getAll(controller.signal)
      .then((list) => {
        setCategories(list);
        if (!initialData && list.length > 0) {
          setCategory((prev) => prev || list[0]._id);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError("Không thể tải danh sách danh mục.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadingCategories(false);
        }
      });

    return () => controller.abort();
  }, [initialData]);

  useEffect(() => {
    return () => {
      if (previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Vui lòng chọn tệp hình ảnh hợp lệ.");
      return;
    }
    setError("");
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleIngredientChange = (
    index: number,
    field: keyof Ingredient,
    value: string | number,
  ) => {
    setIngredients((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item;
        return { ...item, [field]: value };
      }),
    );
  };

  const addIngredient = () => {
    setIngredients((prev) => [...prev, { name: "", quantity: 1, unit: "" }]);
  };

  const removeIngredient = (index: number) => {
    if (ingredients.length <= 1) return;
    setIngredients((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleStepChange = (index: number, instruction: string) => {
    setSteps((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, instruction } : item,
      ),
    );
  };

  const addStep = () => {
    setSteps((prev) => [
      ...prev,
      { stepNumber: prev.length + 1, instruction: "" },
    ]);
  };

  const removeStep = (index: number) => {
    if (steps.length <= 1) return;
    setSteps((prev) =>
      prev
        .filter((_, idx) => idx !== index)
        .map((item, idx) => ({ ...item, stepNumber: idx + 1 })),
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const trimmedTitle = title.trim();
    const parsedTime = Number(cookingTime);

    if (!trimmedTitle) {
      setError("Vui lòng nhập tên món ăn.");
      return;
    }
    if (!category) {
      setError("Vui lòng chọn danh mục.");
      return;
    }
    if (!Number.isFinite(parsedTime) || parsedTime <= 0) {
      setError("Thời gian nấu phải lớn hơn 0 phút.");
      return;
    }
    if (!initialData && !imageFile) {
      setError("Vui lòng chọn ảnh minh họa cho món ăn.");
      return;
    }

    const validIngredients = ingredients
      .map((item) => ({
        name: item.name.trim(),
        quantity: Number(item.quantity),
        unit: item.unit.trim(),
      }))
      .filter((item) => item.name.length > 0);

    if (
      validIngredients.length === 0 ||
      validIngredients.some(
        (item) =>
          !Number.isFinite(item.quantity) || item.quantity <= 0 || !item.unit,
      )
    ) {
      setError("Mỗi nguyên liệu cần có đủ tên, số lượng (> 0) và đơn vị.");
      return;
    }

    const validSteps = steps
      .map((item) => item.instruction.trim())
      .filter((text) => text.length > 0)
      .map((instruction, idx) => ({
        stepNumber: idx + 1,
        instruction,
      }));

    if (validSteps.length === 0) {
      setError("Vui lòng nhập ít nhất 1 bước thực hiện.");
      return;
    }

    await onSubmit({
      title: trimmedTitle,
      description: description.trim(),
      cookingTime: parsedTime,
      difficulty,
      category,
      ingredients: validIngredients,
      steps: validSteps,
      image: imageFile,
    });
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>Thông tin cơ bản</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="recipe-title">Tên món ăn *</Label>
            <Input
              id="recipe-title"
              placeholder="Ví dụ: Phở bò tái chín"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="recipe-description">Mô tả ngắn</Label>
            <Textarea
              id="recipe-description"
              placeholder="Giới thiệu hương vị, nguồn gốc hoặc điểm đặc biệt của món ăn..."
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="recipe-category">Danh mục *</Label>
              <NativeSelect
                id="recipe-category"
                className="w-full"
                size="sm"
                disabled={loadingCategories}
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                {categories.length === 0 && (
                  <NativeSelectOption value="">
                    Đang tải danh mục...
                  </NativeSelectOption>
                )}
                {categories.map((cat) => (
                  <NativeSelectOption key={cat._id} value={cat._id}>
                    {cat.name}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>

            <div className="space-y-2">
              <Label htmlFor="recipe-difficulty">Độ khó *</Label>
              <NativeSelect
                id="recipe-difficulty"
                className="w-full"
                size="sm"
                value={difficulty}
                onChange={(event) =>
                  setDifficulty(
                    event.target.value as RecipeSummary["difficulty"],
                  )
                }
              >
                {DIFFICULTIES.map((level) => (
                  <NativeSelectOption key={level} value={level}>
                    {level}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>

            <div className="space-y-2">
              <Label htmlFor="recipe-time">Thời gian nấu (phút) *</Label>
              <Input
                id="recipe-time"
                type="number"
                min={1}
                value={cookingTime}
                onChange={(event) => setCookingTime(event.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="recipe-image">
              Ảnh minh họa {initialData ? "(chọn nếu muốn thay ảnh mới)" : "*"}
            </Label>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <Label
                htmlFor="recipe-image"
                className="flex h-36 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg    bg-muted/30 px-4 text-center text-xs text-muted-foreground transition-colors hover:bg-muted/50 sm:w-56"
              >
                <RiImageLine className="size-6" />
                <span>Chọn ảnh từ máy</span>
                <input
                  id="recipe-image"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageChange}
                />
              </Label>

              {previewUrl && (
                <img
                  src={previewUrl}
                  alt="Xem trước món ăn"
                  className="h-36 w-full rounded-lg  object-cover sm:w-56"
                />
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Nguyên liệu *</CardTitle>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={addIngredient}
          >
            <RiAddLine />
            Thêm nguyên liệu
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {ingredients.map((item, index) => (
            <div
              key={index}
              className="grid grid-cols-[1fr_90px_100px_auto] items-center gap-2"
            >
              <Input
                placeholder="Tên nguyên liệu (vd: Thịt bò)"
                value={item.name}
                onChange={(event) =>
                  handleIngredientChange(index, "name", event.target.value)
                }
              />
              <Input
                type="number"
                step="any"
                min={0.1}
                placeholder="Số lượng"
                value={isNaN(item.quantity) ? "" : item.quantity}
                onChange={(event) => {
                  handleIngredientChange(
                    index,
                    "quantity",
                    parseFloat(event.target.value),
                  );
                }}
              />
              <Input
                placeholder="Đơn vị (g, ml...)"
                value={item.unit}
                onChange={(event) =>
                  handleIngredientChange(index, "unit", event.target.value)
                }
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={ingredients.length <= 1}
                onClick={() => removeIngredient(index)}
              >
                <RiDeleteBinLine className="text-destructive" />
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Các bước thực hiện *</CardTitle>
          <Button type="button" variant="secondary" size="sm" onClick={addStep}>
            <RiAddLine />
            Thêm bước
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {steps.map((step, index) => (
            <div key={index} className="flex items-start gap-2">
              <span className="mt-1.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                {index + 1}
              </span>
              <Textarea
                rows={2}
                placeholder={`Mô tả chi tiết bước ${index + 1}...`}
                value={step.instruction}
                onChange={(event) =>
                  handleStepChange(index, event.target.value)
                }
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={steps.length <= 1}
                onClick={() => removeStep(index)}
              >
                <RiDeleteBinLine className="text-destructive" />
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      {error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}

      <div className="flex items-center justify-end gap-3">
        <Button
          type="button"
          variant="secondary"
          disabled={submitting}
          onClick={onCancel}
        >
          Hủy
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? "Đang lưu..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}
