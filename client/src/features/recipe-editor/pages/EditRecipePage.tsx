import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { RECIPES_API } from "@/api/recipe.api";
import { useAuth } from "@/contexts/AuthContext";
import { useFetch } from "@/hooks/useFetch";
import {
  RecipeForm,
  type RecipeFormValues,
} from "../components/RecipeForm";

export function EditRecipePage() {
  const { recipeId } = useParams<{ recipeId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const {
    data: recipe,
    loading,
    error,
  } = useFetch(
    (signal) => RECIPES_API.getById(recipeId!, signal),
    [recipeId],
    { enabled: Boolean(recipeId) },
  );

  const isAuthorized =
    recipe && user
      ? user._id === recipe.author._id || user.role === "admin"
      : true;

  useEffect(() => {
    if (error) {
      toast.error(error || "Không tìm thấy công thức.");
      navigate("/recipes", { replace: true });
    }
  }, [error, navigate]);

  useEffect(() => {
    if (recipe && user && !isAuthorized) {
      toast.error("Bạn không có quyền chỉnh sửa công thức này.");
      navigate("/recipes", { replace: true });
    }
  }, [recipe, user, isAuthorized, navigate]);

  const handleUpdate = async (values: RecipeFormValues) => {
    if (!recipeId) return;
    setSubmitting(true);
    try {
      await RECIPES_API.update(recipeId, {
        title: values.title,
        description: values.description,
        cookingTime: values.cookingTime,
        difficulty: values.difficulty,
        category: values.category,
        ingredients: values.ingredients,
        steps: values.steps,
        ...(values.image ? { image: values.image } : {}),
      });
      toast.success("Đã cập nhật công thức.");
      navigate(`/recipes/${recipeId}`);
    } catch (requestError) {
      toast.error(
        (requestError as { message?: string })?.message ||
          "Không thể cập nhật công thức.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-8 text-sm text-muted-foreground">
        Đang tải dữ liệu công thức...
      </main>
    );
  }

  if (!recipe || !isAuthorized) {
    return null;
  }

  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8">
      <div>
        <h1 className="font-heading text-2xl font-semibold">
          Chỉnh sửa công thức
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{recipe.title}</p>
      </div>

      <RecipeForm
        initialData={recipe}
        submitting={submitting}
        submitLabel="Lưu thay đổi"
        onSubmit={handleUpdate}
        onCancel={() => navigate(-1)}
      />
    </main>
  );
}