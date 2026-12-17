import type { ShoppingRecipeReference } from "../utils/shoppingList";
import { RecipeThumbnail } from "./RecipeThumbnail";

interface RecipeChipsProps {
  recipes: ShoppingRecipeReference[];
}

function RecipeChips({ recipes }: RecipeChipsProps) {
  if (recipes.length === 0) return null;

  const visibleRecipes = recipes.slice(0, 2);
  const hiddenCount = recipes.length - visibleRecipes.length;
  const fullList = recipes.map((recipe) => recipe.title).join(", ");
  const accessibleLabel = `Món có dùng nguyên liệu này: ${fullList}`;

  return (
    <span
      className="flex min-w-0 flex-wrap items-center gap-1 print:hidden"
      title={fullList}
      aria-label={accessibleLabel}
      role="group"
    >
      {visibleRecipes.map((recipe) => (
        <span
          key={recipe.id}
          className="inline-flex max-w-full items-start gap-1.5 rounded-full border border-foreground bg-muted py-1 pl-1 pr-2 text-sm text-foreground"
          title={recipe.title}
          aria-label={recipe.title}
          role="img"
        >
          <RecipeThumbnail
            imageUrl={recipe.imageUrl}
            title={recipe.title}
            size="chip"
          />
          <span className="min-w-0 whitespace-normal break-words">
            {recipe.title}
          </span>
        </span>
      ))}
      {hiddenCount > 0 && (
        <span
          className="rounded-full border border-foreground bg-muted px-2 py-1 text-sm text-foreground"
          title={fullList}
          aria-label={`${hiddenCount} món khác: ${recipes
            .slice(2)
            .map((recipe) => recipe.title)
            .join(", ")}`}
          role="img"
        >
          +{hiddenCount}
        </span>
      )}
    </span>
  );
}

export { RecipeChips };
