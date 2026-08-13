import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { RecipesListScreen } from "@/screens/RecipesListScreen";
import { RecipeEditorScreen } from "@/screens/RecipeEditorScreen";
import type { RecipesStackParamList } from "@/navigation/types";

const Stack = createNativeStackNavigator<RecipesStackParamList>();

export function RecipesNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="RecipesList" component={RecipesListScreen} options={{ title: "Recipes" }} />
      <Stack.Screen name="RecipeEditor" component={RecipeEditorScreen} />
    </Stack.Navigator>
  );
}
