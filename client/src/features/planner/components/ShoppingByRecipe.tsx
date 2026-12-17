import { Link } from "react-router";
import { RiArrowRightLine } from "@remixicon/react";
import { formatIngredientAmount } from "../utils/shoppingList";
import type { ShoppingRecipeGroup } from "../utils/shoppingRecipes";
import { RecipeThumbnail } from "./RecipeThumbnail";

interface ShoppingByRecipeProps {
  recipes: ShoppingRecipeGroup[];
}

function ShoppingByRecipe({ recipes }: ShoppingByRecipeProps) {
  return (
    <ul className="space-y-3">
      {recipes.map((recipe) => (
        <li
          key={recipe.recipeId}
          className="rounded-xl border border-border bg-card p-4 shadow-sm transition-colors duration-150 motion-reduce:transition-none sm:p-5"
        >
          <article>
            <div className="flex items-start gap-3">
              <RecipeThumbnail
                imageUrl={recipe.imageUrl}
                title={recipe.title}
                size="card"
              />
              <div className="min-w-0 flex-1">
                <h3 className="font-heading text-lg font-semibold text-foreground">
                  {recipe.title}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Dùng ở: {recipe.locations[0]} · {recipe.mealCount} bữa
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {recipe.ingredients.length} nguyên liệu · {recipe.cookingTime}{" "}
                  phút
                </p>
              </div>
            </div>
            <ul className="mt-4 space-y-2 border-t border-border pt-3">
              {recipe.ingredients.map((ingredient, index) => (
                <li
                  key={`${ingredient.name}-${ingredient.unit}-${index}`}
                  className="flex min-h-11 items-center justify-between gap-3 text-sm text-foreground"
                >
                  <span>{ingredient.name}</span>
                  <span className="shrink-0 font-semibold tabular-nums">
                    {formatIngredientAmount(
                      ingredient.quantity,
                      ingredient.unit,
                    )}
                  </span>
                </li>
              ))}
            </ul>
            <Link
              to={`/recipes/${recipe.recipeId}/cook`}
              className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Nấu món này
              <RiArrowRightLine aria-hidden="true" />
            </Link>
          </article>
        </li>
      ))}
    </ul>
  );
}

export { ShoppingByRecipe };
