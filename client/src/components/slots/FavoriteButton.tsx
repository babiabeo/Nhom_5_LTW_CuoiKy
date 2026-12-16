import { useState, type MouseEvent } from "react";
import { useLocation, useNavigate } from "react-router";
import { RiHeartFill, RiHeartLine } from "@remixicon/react";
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
      variant="secondary"
      disabled={pending}
      onClick={handleClick}
      className={cn("bg-secondary size-7 md:size-9", className)}
    >
      {liked ? (
        <RiHeartFill className="size-4 md:size-5" color="red" />
      ) : (
        <RiHeartLine className="size-4 md:size-5 text-muted-foreground" />
      )}
    </Button>
  );
}

export { FavoriteButton };
