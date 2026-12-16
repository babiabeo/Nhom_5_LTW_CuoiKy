import { useMemo, useState } from "react";
import {
  RiSubtractLine,
  RiAddLine,
  RiRefreshLine,
} from "@remixicon/react";
import type { Ingredient } from "@/api/recipe.api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ServingsScalerProps {
  ingredients: Ingredient[];
  baseServings?: number;
}

function formatQuantity(value: number): string {
  if (!Number.isFinite(value)) return "0";
  return Number(value.toFixed(2)).toString();
}

export function ServingsScaler({
  ingredients,
  baseServings = 1,
}: ServingsScalerProps) {
  const [servings, setServings] = useState(baseServings);

  const scaledIngredients = useMemo(() => {
    const ratio = servings / (baseServings || 1);
    return ingredients.map((item) => ({
      ...item,
      scaledQuantity: item.quantity * ratio,
    }));
  }, [ingredients, servings, baseServings]);

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 ">
        <CardTitle className="text-base">Nguyên liệu</CardTitle>
        <div className="flex w-full items-center justify-between gap-2">
          <span className="text-xs text-muted-foreground">Khẩu phần:</span>

          <div className="inline-flex items-center gap-1 rounded-md  p-0.5">
            {servings !== baseServings && (
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label="Đặt lại khẩu phần mặc định"
                onClick={() => setServings(baseServings)}
              >
                <RiRefreshLine />
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label="Giảm khẩu phần"
              disabled={servings <= 1}
              onClick={() => setServings((prev) => Math.max(1, prev - 1))}
            >
              <RiSubtractLine />
            </Button>
            <span className="min-w-8 text-center text-xs font-semibold tabular-nums">
              {servings}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label="Tăng khẩu phần"
              disabled={servings >= 20}
              onClick={() => setServings((prev) => Math.min(20, prev + 1))}
            >
              <RiAddLine />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {scaledIngredients.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Chưa có thông tin nguyên liệu.
          </p>
        ) : (
          <ul className="divide-y">
            {scaledIngredients.map((item, index) => (
              <li
                key={`${item.name}-${item.unit}-${index}`}
                className="flex items-center justify-between gap-4 py-2.5 text-xs sm:text-sm"
              >
                <span className="font-medium">{item.name}</span>
                <span className="shrink-0 tabular-nums text-muted-foreground">
                  {formatQuantity(item.scaledQuantity)} {item.unit}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}