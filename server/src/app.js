import express from "express";
import cors from "cors";

import { getSuggestedRecipes } from "./controllers/recipe.controller.js";
import { errorHandler } from "./middlewares/error.middleware.js";

import authRouter from "./routes/auth.routes.js";
import categoryRouter from "./routes/category.routes.js";
import recipeRouter from "./routes/recipe.routes.js";
import userRouter from "./routes/user.routes.js";

import { successJson } from "./utils/json.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json(successJson(new Date().toISOString()));
});

app.use("/auth", authRouter);
app.use("/categories", categoryRouter);
app.use("/recipes", recipeRouter);
app.use("/recipes-suggest", getSuggestedRecipes);
app.use("/users", userRouter);

app.use((req, _res, next) => {
  const error = new Error(`Không tìm thấy đường dẫn: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
});

app.use(errorHandler);

export default app;
