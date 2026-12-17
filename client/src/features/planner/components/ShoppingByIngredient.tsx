import { useState } from "react";
import {
  RiCupLine,
  RiFlaskLine,
  RiFridgeLine,
  RiKnifeLine,
  RiLeafLine,
  RiMoreLine,
} from "@remixicon/react";
import type {
  ShoppingListItem,
  ShoppingRecipeReference,
} from "../utils/shoppingList";
import {
  getIngredientCategory,
  SHOPPING_CATEGORIES,
  type IngredientCategoryId,
} from "../utils/ingredientCategory";
import { RecipeChips } from "./RecipeChips";
import { ShoppingIngredientRow } from "./ShoppingIngredientRow";

interface ShoppingByIngredientProps {
  items: ShoppingListItem[];
  checked: Record<string, boolean>;
  onToggle: (key: string, checked: boolean) => void;
}

const CATEGORY_ICONS = {
  meat: RiKnifeLine,
  vegetables: RiLeafLine,
  dairy: RiFridgeLine,
  seasonings: RiFlaskLine,
  "dry-goods": RiCupLine,
  other: RiMoreLine,
} satisfies Record<IngredientCategoryId, typeof RiKnifeLine>;

function getSharedRecipe(items: ShoppingListItem[]) {
  const recipes = new Map<string, ShoppingRecipeReference>();
  items.forEach((item) =>
    item.recipes.forEach((recipe) => recipes.set(recipe.id, recipe)),
  );
  return recipes.size === 1 ? [...recipes.values()] : [];
}

function ShoppingByIngredient({
  items,
  checked,
  onToggle,
}: ShoppingByIngredientProps) {
  const [expandedBoughtGroups, setExpandedBoughtGroups] = useState<
    Record<string, boolean>
  >({});

  return (
    <div className="space-y-4">
      {SHOPPING_CATEGORIES.map((category) => {
        const categoryItems = items.filter(
          (item) => getIngredientCategory(item.name) === category.id,
        );
        if (categoryItems.length === 0) return null;

        const pendingItems = categoryItems.filter((item) => !checked[item.key]);
        const boughtItems = categoryItems.filter((item) => checked[item.key]);
        const sharedRecipe = getSharedRecipe(categoryItems);
        const Icon = CATEGORY_ICONS[category.id];
        const boughtIsExpanded = Boolean(expandedBoughtGroups[category.id]);
        const boughtListId = `bought-${category.id}`;

        return (
          <section
            key={category.id}
            className="overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-colors duration-150 motion-reduce:transition-none"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
              <div className="flex items-center gap-2">
                <Icon className="size-5 text-foreground" aria-hidden="true" />
                <h3 className="font-semibold text-foreground">
                  {category.title}
                  <span className="ml-2 text-sm font-normal text-muted-foreground">
                    {categoryItems.length} nguyên liệu
                  </span>
                </h3>
              </div>
              {sharedRecipe.length === 1 && (
                <RecipeChips recipes={sharedRecipe} />
              )}
            </div>
            {pendingItems.length > 0 && (
              <ul>
                {pendingItems.map((item) => (
                  <ShoppingIngredientRow
                    key={item.key}
                    item={item}
                    checked={false}
                    showRecipeChips={sharedRecipe.length !== 1}
                    onToggle={onToggle}
                  />
                ))}
              </ul>
            )}
            {boughtItems.length > 0 && (
              <div className="border-t border-border">
                <button
                  type="button"
                  aria-expanded={boughtIsExpanded}
                  aria-controls={boughtListId}
                  onClick={() =>
                    setExpandedBoughtGroups((previous) => ({
                      ...previous,
                      [category.id]: !previous[category.id],
                    }))
                  }
                  className="flex min-h-11 w-full items-center justify-between bg-muted px-4 text-left text-sm font-semibold text-foreground transition-colors duration-150 hover:bg-background motion-reduce:transition-none print:hidden"
                >
                  <span>Đã mua ({boughtItems.length})</span>
                  <span aria-hidden="true">{boughtIsExpanded ? "−" : "+"}</span>
                </button>
                <ul
                  id={boughtListId}
                  className={boughtIsExpanded ? "" : "hidden print:block"}
                >
                  {boughtItems.map((item) => (
                    <ShoppingIngredientRow
                      key={item.key}
                      item={item}
                      checked
                      showRecipeChips={sharedRecipe.length !== 1}
                      onToggle={onToggle}
                    />
                  ))}
                </ul>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

export { ShoppingByIngredient };
