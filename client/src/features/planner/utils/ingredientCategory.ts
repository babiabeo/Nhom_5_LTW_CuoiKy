export type IngredientCategoryId =
  | "meat"
  | "vegetables"
  | "dairy"
  | "seasonings"
  | "dry-goods"
  | "other";

export const SHOPPING_CATEGORIES: {
  id: IngredientCategoryId;
  title: string;
}[] = [
  { id: "meat", title: "Thịt & hải sản" },
  { id: "vegetables", title: "Rau củ" },
  { id: "dairy", title: "Sữa, trứng & bơ" },
  { id: "seasonings", title: "Gia vị & nước chấm" },
  { id: "dry-goods", title: "Bột, đồ khô & ngũ cốc" },
  { id: "other", title: "Khác" },
];

const CATEGORY_KEYWORDS: Record<
  Exclude<IngredientCategoryId, "other">,
  string[]
> = {
  meat: [
    "thit",
    "ca hoi",
    "ca basa",
    "ca thu",
    "tom",
    "muc",
    "thit ga",
    "uc ga",
    "dui ga",
    "vit",
    "bo vien",
    "hai san",
  ],
  vegetables: [
    "ca rot",
    "cai thao",
    "chanh",
    "gung",
    "hanh",
    "toi",
    "dau bap",
    "ot",
    "rau",
    "nam",
    "khoai",
    "ca chua",
    "dua leo",
    "bap",
  ],
  dairy: [
    "sua",
    "pho mai",
    "trung",
    "bo lat",
    "whipping cream",
    "kem tuoi",
    "yogurt",
    "sua chua",
  ],
  seasonings: [
    "muoi",
    "bot nem",
    "nuoc mam",
    "tieu",
    "duong",
    "mat ong",
    "dau hao",
    "dau an",
    "nuoc tuong",
    "giam",
    "sa te",
  ],
  "dry-goods": [
    "banh mi",
    "bot cacao",
    "bot mi",
    "bot no",
    "gelatin",
    "ngu coc",
    "mi kho",
    "bun kho",
  ],
};

function normalizeIngredientForCategory(name: string) {
  return name
    .trim()
    .toLocaleLowerCase("vi-VN")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}

function hasWholeKeyword(name: string, keyword: string) {
  const escapedKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^a-z0-9])${escapedKeyword}($|[^a-z0-9])`).test(name);
}

function getIngredientCategory(name: string): IngredientCategoryId {
  const normalizedName = normalizeIngredientForCategory(name);

  for (const category of SHOPPING_CATEGORIES) {
    if (category.id === "other") continue;
    if (CATEGORY_KEYWORDS[category.id].some((keyword) =>
      hasWholeKeyword(normalizedName, keyword),
    )) {
      return category.id;
    }
  }

  return "other";
}

export { getIngredientCategory, normalizeIngredientForCategory };
