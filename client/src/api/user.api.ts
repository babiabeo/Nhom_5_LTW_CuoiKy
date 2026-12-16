import axiosClient from "./axiosClient";
import type { Ingredient } from "./recipe.api";
import type { Pagination } from "./types";

export interface User {
  _id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: "admin" | "user";
  createdAt: string;
}

export interface UserMe extends User {
  favorites: string[]; // favorite recipes' IDs
}

export interface Favorite {
  _id: string;
  title: string;
  imageUrl: string;
  cookingTime: number; // in minute
  difficulty: "Dễ" | "Trung bình" | "Khó";
  averageRating: number;
  reviewCount: number;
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
}

export interface PlannedRecipe {
  _id: string;
  title: string;
  imageUrl: string;
  cookingTime: number;
  ingredients: Ingredient[];
}

export type DayMeal<T> = Record<"breakfast" | "lunch" | "dinner", T | null>;

export interface MealPlan {
  days: {
    mon: DayMeal<PlannedRecipe>;
    wed: DayMeal<PlannedRecipe>;
    tue: DayMeal<PlannedRecipe>;
    thu: DayMeal<PlannedRecipe>;
    fri: DayMeal<PlannedRecipe>;
    sat: DayMeal<PlannedRecipe>;
    sun: DayMeal<PlannedRecipe>;
  };
  createdAt: string;
  updatedAt: string;
}

type MealPlanAPIBody = Partial<
  Record<"mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun", DayMeal<string>>
>;

interface UsersPagination {
  users: User[];
  pagination: Pagination;
}

export const USERS_API = {
  getAll: (
    params?: { search?: string; role?: string; page?: number; limit?: number },
    signal?: AbortSignal,
  ) => axiosClient.get<unknown, UsersPagination>("/users", { params, signal }),

  getById: (id: string, signal?: AbortSignal) =>
    axiosClient.get<unknown, User>(`/users/${id}`, { signal }),
  updateRole: (id: string, newRole: "admin" | "user") =>
    axiosClient.patch<unknown, User>(`/users/${id}/role`, { role: newRole }),
  deleteUser: (id: string, password: string) =>
    axiosClient.delete<unknown, string>(`/users/${id}`, {
      data: { password },
    }),

  getMe: (signal?: AbortSignal) =>
    axiosClient.get<unknown, UserMe>("/users/me", { signal }),
  updateMe: (newName: string, avatar?: File) => {
    if (!avatar) {
      return axiosClient.patch<unknown, UserMe>("/users/me", {
        name: newName,
      });
    }

    const formData = new FormData();
    formData.append("name", newName);
    formData.append("avatar_image", avatar);
    return axiosClient.patch<unknown, UserMe>("/users/me", formData);
  },
  deleteMe: (password: string) =>
    axiosClient.delete<unknown, string>("/users/me", { data: { password } }),

  getFavorites: (signal?: AbortSignal) =>
    axiosClient.get<unknown, Favorite[]>("/users/me/favorites", { signal }),
  updateFavorites: (recipeId: string) =>
    axiosClient.patch<unknown, { isFavorite: boolean; favorites: string[] }>(
      "/users/me/favorites",
      { recipeId },
    ),

  getMealPlan: (signal?: AbortSignal) =>
    axiosClient.get<unknown, MealPlan>("/users/me/meal_plan", { signal }),
  updateMealPlan: (plan: MealPlanAPIBody) =>
    axiosClient.put<unknown, MealPlan>("/users/me/meal_plan", { days: plan }),
};
