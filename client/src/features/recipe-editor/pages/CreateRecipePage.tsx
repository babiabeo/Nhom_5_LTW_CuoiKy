import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "@/components/ui/toast";
import { RECIPES_API } from "@/api/recipe.api";
import {
  RecipeForm,
  type RecipeFormValues,
} from "../components/RecipeForm";

export function CreateRecipePage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async (values: RecipeFormValues) => {
    if (!values.image) return;
    setSubmitting(true);
    try {
      const created = await RECIPES_API.create({
        title: values.title,
        description: values.description,
        cookingTime: values.cookingTime,
        difficulty: values.difficulty,
        category: values.category,
        ingredients: values.ingredients,
        steps: values.steps,
        image: values.image,
      });
      toast.add({
        type: "success",
        description: "Đã gửi công thức thành công, vui lòng chờ duyệt.",
      });
      navigate(`/recipes/${created._id}`);
    } catch (requestError) {
      toast.add({
        type: "error",
        description:
          (requestError as { message?: string })?.message ||
          "Không thể tạo công thức.",
        priority: "high",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="space-y-6">
      <div className="border-b border-border pb-5">
        <h1 className="font-heading text-2xl font-semibold">
          Tạo công thức mới
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Chia sẻ công thức nấu ăn của bạn với cộng đồng.
        </p>
      </div>

      <RecipeForm
        submitting={submitting}
        submitLabel="Đăng công thức"
        onSubmit={handleCreate}
        onCancel={() => navigate(-1)}
      />
    </section>
  );
}