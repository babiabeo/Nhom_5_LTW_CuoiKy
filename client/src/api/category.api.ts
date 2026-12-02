import axiosClient from "./axiosClient";

export interface Category {
  _id: string;
  name: string;
  description: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
}

interface CategoryAPIBody {
  name: string;
  slug: string;
  description?: string;
}

export const CATEGORIES_API = {
  getAll: (signal?: AbortSignal) => axiosClient.get<unknown, Category[]>("/categories", { signal }),
  getById: (id: string, signal?: AbortSignal) =>
    axiosClient.get<unknown, Category>(`/categories/${id}`, { signal }),

  create: (data: CategoryAPIBody) =>
    axiosClient.post<unknown, Category>("/categories", data),
  update: (id: string, data: CategoryAPIBody) =>
    axiosClient.put<unknown, Category>(`/categories/${id}`, data),
  delete: (id: string) =>
    axiosClient.delete<unknown, string>(`/categories/${id}`),
};
