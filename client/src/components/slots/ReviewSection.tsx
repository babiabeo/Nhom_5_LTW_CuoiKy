import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import {
  RiEyeLine,
  RiEyeOffLine,
  RiStarFill,
  RiStarLine,
  RiDeleteBinLine,
} from "@remixicon/react";
import { toast } from "@/components/ui/toast";
import { cn } from "cn";
import { RECIPES_API, type Review } from "@/api/recipe.api";
import { StarDisplay } from "@/components/shared/StarDisplay";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useFetch } from "@/hooks/useFetch";
import type { UserMe } from "@/api/user.api";

interface ReviewSectionProps {
  recipeId: string;
  authorId: string;
  user: UserMe | null;
  onChanged?: () => void;
}

function ReviewSection({ user, recipeId, authorId, onChanged }: ReviewSectionProps) {
  const isAdmin = user?.role === "admin";
  const isAuthor = Boolean(user && user._id === authorId);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const { data, loading, error, refetch } = useFetch(
    (signal) =>
      RECIPES_API.getAllReviews(recipeId, { includeHidden: isAdmin }, signal),
    [recipeId, isAdmin],
    { enabled: Boolean(recipeId) },
  );

  const reviews: Review[] = Array.isArray(data) ? data : [];

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");

    if (rating < 1 || rating > 5) {
      setFormError("Vui lòng chọn số sao từ 1 đến 5.");
      return;
    }

    setSubmitting(true);
    try {
      await RECIPES_API.createReview(recipeId, {
        rating,
        comment: comment.trim(),
      });
      setRating(0);
      setComment("");
      toast.add({
        type: "success",
        description: "Đã gửi đánh giá.",
      });
      refetch();
      onChanged?.();
    } catch (requestError) {
      const err = requestError as { status?: number; message?: string };
      const message =
        err?.status === 409
          ? err.message || "Bạn đã đánh giá công thức này rồi."
          : err?.message || "Không thể gửi đánh giá.";
      setFormError(message);
      toast.add({
        type: "error",
        description: message,
        priority: "high",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId: string) => {
    setDeletingId(reviewId);
    try {
      await RECIPES_API.deleteReview(recipeId, reviewId);
      toast.add({
        type: "success",
        description: "Đã xóa đánh giá.",
      });
      refetch();
      onChanged?.();
    } catch (requestError) {
      toast.add({
        type: "error",
        description:
          (requestError as { message?: string })?.message ||
          "Không thể xóa đánh giá.",
        priority: "high",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggleVisibility = async (reviewId: string) => {
    setTogglingId(reviewId);
    try {
      const updated = await RECIPES_API.toggleReviewVisibility(
        recipeId,
        reviewId,
      );
      toast.add({
        type: "success",
        description: updated.isHidden ? "Đã ẩn đánh giá." : "Đã hiện đánh giá.",
      });
      refetch();
      onChanged?.();
    } catch (requestError) {
      toast.add({
        type: "error",
        description:
          (requestError as { message?: string })?.message ||
          "Không thể thay đổi trạng thái đánh giá.",
        priority: "high",
      });
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-heading text-xl font-semibold">
          Đánh giá ({reviews.length})
        </h2>
      </div>

      {!user && (
        <Card>
          <CardContent className="py-4 text-sm text-muted-foreground">
            <Link to="/login" className="font-medium text-foreground underline">
              Đăng nhập
            </Link>{" "}
            để viết đánh giá cho công thức này.
          </CardContent>
        </Card>
      )}

      {user && isAuthor && (
        <Card>
          <CardContent className="py-4 text-sm text-muted-foreground">
            Bạn là tác giả của công thức này nên không thể tự đánh giá.
          </CardContent>
        </Card>
      )}

      {user && !isAuthor && (
        <Card>
          <CardHeader>
            <CardTitle>Viết đánh giá của bạn</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const RatingStar =
                      star <= rating ? RiStarFill : RiStarLine;

                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => {
                          setRating(star);
                          if (formError) {
                            setFormError("");
                          }
                        }}
                        aria-label={`${star} sao`}
                        className="rounded-md p-1 transition-colors hover:bg-muted"
                      >
                        <RatingStar
                          size={28}
                          className={cn(
                            star <= rating
                              ? "text-amber-500"
                              : "text-muted-foreground/40",
                          )}
                        />
                      </button>
                    );
                  })}
                  {rating > 0 && (
                    <span className="ml-2 text-xs text-muted-foreground">
                      {rating} / 5 sao
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="review-comment">Bình luận</Label>
                <Textarea
                  id="review-comment"
                  placeholder="Chia sẻ cảm nhận của bạn về món ăn..."
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                />
              </div>

              {formError && (
                <p role="alert" className="text-sm text-destructive">
                  {formError}
                </p>
              )}

              <Button type="submit" disabled={submitting}>
                {submitting ? "Đang gửi..." : "Gửi đánh giá"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {loading && (
        <p className="text-sm text-muted-foreground">Đang tải đánh giá...</p>
      )}

      {!loading && error && (
        <Card>
          <CardContent className="flex items-center justify-between gap-4 py-4">
            <p className="text-sm text-destructive">{error}</p>
            <Button variant="secondary" size="sm" onClick={refetch}>
              Thử lại
            </Button>
          </CardContent>
        </Card>
      )}

      {!loading && !error && reviews.length === 0 && (
        <Card>
          <CardContent className="py-6 text-center text-sm text-muted-foreground">
            Chưa có đánh giá nào cho công thức này.
          </CardContent>
        </Card>
      )}

      {!loading && !error && reviews.length > 0 && (
        <div className="space-y-3">
          {reviews.map((review) => {
            const isOwner = Boolean(user && review.user?._id === user._id);
            const reviewerName = review.user?.name || "Người dùng";
            const reviewerInitial =
              reviewerName.trim().charAt(0).toUpperCase() || "U";

            return (
              <Card
                key={review._id}
                className={cn(review.isHidden && "opacity-60")}
              >
                <CardContent className="py-4">
                  <div className="flex items-start gap-4">
                    {review.user?._id ? (
                      <Link
                        to={`/users/${review.user._id}`}
                        className="shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                        aria-label={`Trang cá nhân của ${reviewerName}`}
                      >
                        <Avatar className="size-14 text-lg sm:size-16 sm:text-xl">
                          {review.user.avatarUrl && (
                            <AvatarImage src={review.user.avatarUrl} alt="" />
                          )}
                          <AvatarFallback className="font-semibold text-primary">
                            {reviewerInitial}
                          </AvatarFallback>
                        </Avatar>
                      </Link>
                    ) : (
                      <Avatar className="size-14 shrink-0 text-lg sm:size-16 sm:text-xl">
                        <AvatarFallback className="font-semibold text-primary">
                          {reviewerInitial}
                        </AvatarFallback>
                      </Avatar>
                    )}

                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            {review.user?._id ? (
                              <Link
                                to={`/users/${review.user._id}`}
                                className="font-medium hover:underline"
                              >
                                {reviewerName}
                              </Link>
                            ) : (
                              <span className="font-medium">
                                {reviewerName}
                              </span>
                            )}
                            <span className="text-xs text-muted-foreground">
                              {new Date(review.createdAt).toLocaleDateString(
                                "vi-VN",
                                {
                                  day: "2-digit",
                                  month: "2-digit",
                                  year: "numeric",
                                },
                              )}
                            </span>
                            {review.isHidden && (
                              <Badge variant="secondary">Đã ẩn</Badge>
                            )}
                          </div>
                          <StarDisplay rating={review.rating} />
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {isAdmin && (
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              disabled={togglingId === review._id}
                              onClick={() => handleToggleVisibility(review._id)}
                            >
                              {review.isHidden ? (
                                <>
                                  <RiEyeLine size={16} />
                                  Hiện
                                </>
                              ) : (
                                <>
                                  <RiEyeOffLine size={16} />
                                  Ẩn
                                </>
                              )}
                            </Button>
                          )}

                          {isOwner && (
                            <AlertDialog>
                              <AlertDialogTrigger
                                render={
                                  <Button
                                    type="button"
                                    variant="destructive"
                                    size="sm"
                                    disabled={deletingId === review._id}
                                  />
                                }
                              >
                                <RiDeleteBinLine className="size-3.5" />
                                Xóa
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>
                                    Xóa đánh giá
                                  </AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Bạn có chắc chắn muốn xóa đánh giá này
                                    không?
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Hủy</AlertDialogCancel>
                                  <AlertDialogAction
                                    variant="destructive"
                                    disabled={deletingId === review._id}
                                    onClick={() =>
                                      void handleDelete(review._id)
                                    }
                                  >
                                    {deletingId === review._id
                                      ? "Đang xóa..."
                                      : "Xóa"}
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          )}
                        </div>
                      </div>

                      {review.comment && (
                        <p className="text-sm whitespace-pre-line">
                          {review.comment}
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}

export { ReviewSection };
