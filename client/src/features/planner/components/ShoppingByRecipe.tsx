import {
  formatIngredientAmount,
  type ShoppingRecipeGroup,
} from "../utils/shoppingList";

interface ShoppingByRecipeProps {
  recipes: ShoppingRecipeGroup[];
}

function ShoppingByRecipe({ recipes }: ShoppingByRecipeProps) {
  if (recipes.length === 0) {
    return (
      <p className="text-muted-foreground">
        Chưa có món nào trong thực đơn.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {recipes.map((recipe) => (
        <li key={recipe.recipeId} className="rounded-md border p-4">
          <h3 className="font-semibold text-xl">{recipe.title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Dùng ở: {recipe.locations.join(", ")}
            {recipe.mealCount > 1 && ` (x${recipe.mealCount} bữa)`}
          </p>
          <ul className="mt-3 list-inside list-disc space-y-1 text-sm">
            {recipe.ingredients.map((ingredient, index) => (
              <li
                key={`${ingredient.name}-${ingredient.unit}-${index}`}
              >
                {ingredient.name}:{" "}
                {formatIngredientAmount(ingredient.quantity, ingredient.unit)}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}

export { ShoppingByRecipe };
