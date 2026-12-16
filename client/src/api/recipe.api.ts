import axiosClient from "./axiosClient";
import type { Pagination } from "./types";

type Difficulty = "Dễ" | "Trung bình" | "Khó";

export interface RecipeSummary {
  _id: string;
  title: string;
  description?: string;
  imageUrl: string;
  cookingTime: number; // in minute
  difficulty: Difficulty;
  category: {
    _id: string;
    name: string;
    slug: string;
  };
  author: {
    _id: string;
    name: string;
    role: string;
  };
  status: "pending" | "approved" | "rejected";
  averageRating: number;
  reviewCount: number;
}

export interface Ingredient {
  name: string;
  quantity: number;
  unit: string;
}

export interface Step {
  stepNumber: number;
  instruction: string;
}

export interface Recipe extends RecipeSummary {
  ingredients: Ingredient[];
  steps: Step[];
  createdAt: string;
  updatedAt: string;
}

export interface SuggestedRecipe extends RecipeSummary {
  matchCount: number;
  totalIngredients: number;
}

export interface Review {
  _id: string;
  recipe: string;
  user: {
    _id: string;
    name: string;
    avatarUrl?: string;
    role: "admin" | "user";
  };
  rating: number;
  comment: string;
  isHidden: boolean;
  createdAt: string;
}

interface ReviewAPIBody {
  rating: number;
  comment: string;
}

interface RecipesAPIBody extends Pick<
  Recipe,
  "title" | "cookingTime" | "difficulty" | "ingredients" | "steps"
> {
  description?: string;
  category: string; // category id
  image: File;
}

interface RecipesPagination {
  recipes: RecipeSummary[];
  pagination: Pagination;
}

interface SuggestedRecipesPagination {
  recipes: SuggestedRecipe[];
  pagination: Pagination;
}

export const RECIPES_API = {
  getAll: (
    params: {
      search?: string;
      categories?: string[];
      difficulty?: Difficulty[];
      minRating?: number;
      maxTime?: number;
      status?: "pending" | "approved" | "rejected" | "all";
      author?: string;
      sort?: "rating" | "oldest" | "newest" | "quickest";
      page?: number;
      limit?: number;
    } = {},
    signal?: AbortSignal,
  ) => {
    const { categories, difficulty, ...rest } = params;
    return axiosClient.get<unknown, RecipesPagination>("/recipes", {
      params: {
        ...rest,
        ...(categories?.length ? { categories: categories.join(",") } : {}),
        ...(difficulty?.length ? { difficulty: difficulty.join(",") } : {}),
      },
      signal,
    });
  },
  getSuggest: (ingredients?: string[], signal?: AbortSignal) =>
    axiosClient.get<unknown, SuggestedRecipesPagination>("/recipes-suggest", {
      params: ingredients?.length
        ? { ingredients: ingredients.join(",") }
        : undefined,
      signal,
    }),
  getById: (id: string, signal?: AbortSignal) =>
    axiosClient.get<unknown, Recipe>(`/recipes/${id}`, { signal }),

  create: (data: RecipesAPIBody) => {
    const formData = new FormData();

    formData.append("title", data.title);
    formData.append("description", data.description ?? "");
    formData.append("cookingTime", String(data.cookingTime));
    formData.append("difficulty", data.difficulty);
    formData.append("category", data.category);
    formData.append("ingredients", JSON.stringify(data.ingredients));
    formData.append("steps", JSON.stringify(data.steps));
    formData.append("recipe_image", data.image);

    return axiosClient.post<unknown, Recipe>("/recipes", formData);
  },
  update: (id: string, data: Partial<RecipesAPIBody>) => {
    const formData = new FormData();

    if (data.title !== undefined) {
      formData.append("title", data.title);
    }
    if (data.description !== undefined) {
      formData.append("description", data.description);
    }
    if (data.cookingTime !== undefined) {
      formData.append("cookingTime", String(data.cookingTime));
    }
    if (data.difficulty !== undefined) {
      formData.append("difficulty", data.difficulty);
    }
    if (data.category !== undefined) {
      formData.append("category", data.category);
    }
    if (data.ingredients !== undefined) {
      formData.append("ingredients", JSON.stringify(data.ingredients));
    }
    if (data.steps !== undefined) {
      formData.append("steps", JSON.stringify(data.steps));
    }
    if (data.image instanceof File) {
      formData.append("recipe_image", data.image);
    }

    return axiosClient.patch<unknown, Recipe>(`/recipes/${id}`, formData);
  },
  updateStatus: (id: string, status: "pending" | "approved" | "rejected") =>
    axiosClient.patch<unknown, Recipe>(`/recipes/${id}/status`, {
      status,
    }),
  delete: (id: string) => axiosClient.delete<unknown, string>(`/recipes/${id}`),

  getAllReviews: (
    id: string,
    opts?: { includeHidden?: boolean },
    signal?: AbortSignal,
  ) =>
    axiosClient.get<unknown, Review>(`/recipes/${id}/reviews`, {
      params: opts?.includeHidden ? { includeHidden: true } : undefined,
      signal,
    }),
  createReview: (id: string, data: ReviewAPIBody) =>
    axiosClient.post<unknown, Review>(`/recipes/${id}/reviews`, data),
  toggleReviewVisibility: (id: string, reviewId: string) =>
    axiosClient.patch<unknown, Review>(`/recipes/${id}/reviews/${reviewId}`),
  deleteReview: (id: string, reviewId: string) =>
    axiosClient.delete<unknown, string>(`/recipes/${id}/reviews/${reviewId}`),
};
