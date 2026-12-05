import { useState, type MouseEvent } from "react";
import { useLocation, useNavigate } from "react-router";
import { HeartIcon } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useFavorites } from "@/features/social/useFavorites";

interface FavoriteButtonProps {
  recipeId: string;
  className?: string;
}

function FavoriteButton({ recipeId, className }: FavoriteButtonProps) {
  const { user } = useAuth();
  const { isFavorite, toggle } = useFavorites();
  const navigate = useNavigate();
  const location = useLocation();
  const [pending, setPending] = useState(false);

  const liked = isFavorite(recipeId);

  const handleClick = async (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (!user) {
      navigate("/login", { state: { from: location } });
      return;
    }

    if (pending) {
      return;
    }

    setPending(true);
    try {
      await toggle(recipeId);
    } finally {
      setPending(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      disabled={pending}
      onClick={handleClick}
      aria-label={liked ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
      aria-pressed={liked}
      className={cn(
        "rounded-full bg-background/90 backdrop-blur-xs",
        className,
      )}
    >
      <HeartIcon
        className={cn(
          "size-4 transition-colors",
          liked ? "fill-red-500 text-red-500" : "text-muted-foreground",
        )}
      />
    </Button>
  );
}

export { FavoriteButton };
