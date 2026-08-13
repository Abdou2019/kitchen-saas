export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
  ForgotPassword: undefined;
};

export type IngredientsStackParamList = {
  IngredientsList: undefined;
  IngredientForm: { id?: string };
};

export type RecipesStackParamList = {
  RecipesList: undefined;
  RecipeEditor: { id?: string };
};

export type AppTabParamList = {
  Dashboard: undefined;
  RecipesTab: undefined;
  IngredientsTab: undefined;
  Settings: undefined;
};
