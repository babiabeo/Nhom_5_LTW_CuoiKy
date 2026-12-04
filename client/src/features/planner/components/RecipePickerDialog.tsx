import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDebounce } from "../hooks/useDebounce";
import { useRecipeSearch } from "../hooks/useRecipeSearch";
import { RecipeSearchList } from "./RecipeSearchList";

interface RecipePickerDialogProps {
  open: boolean;
  title: string;
  selectedRecipeId: string | null;
  onPick: (recipeId: string) => void;
  onClose: () => void;
}

function RecipePickerDialog({
  open,
  title,
  selectedRecipeId,
  onPick,
  onClose,
}: RecipePickerDialogProps) {
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const debouncedKeyword = useDebounce(keyword, 400);
  const searchEnabled = open && keyword === debouncedKeyword;
  const recipeSearch = useRecipeSearch(debouncedKeyword, page, searchEnabled);

  const handleKeywordChange = (nextKeyword: string) => {
    setKeyword(nextKeyword);
    setPage(1);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="grid max-h-[85dvh] w-[calc(100%-1rem)] max-w-xl grid-rows-[auto_minmax(0,1fr)] gap-0 overflow-hidden p-0 print:hidden sm:w-full"
      >
        <DialogHeader className="flex-row items-center justify-between gap-4 px-5 py-4">
          <DialogTitle className="text-base">{title}</DialogTitle>
          <Button
            size="icon"
            variant="ghost"
            aria-label="Đóng"
            title="Đóng"
            onClick={onClose}
          >
            <X aria-hidden="true" />
          </Button>
        </DialogHeader>
        <RecipeSearchList
          recipes={recipeSearch.recipes}
          selectedRecipeId={selectedRecipeId}
          keyword={keyword}
          page={page}
          totalPages={recipeSearch.totalPages}
          loading={recipeSearch.loading || keyword !== debouncedKeyword}
          error={recipeSearch.error}
          hasData={recipeSearch.hasData}
          onKeywordChange={handleKeywordChange}
          onPageChange={setPage}
          onPick={onPick}
        />
      </DialogContent>
    </Dialog>
  );
}

export { RecipePickerDialog };
