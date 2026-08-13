import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { IngredientsListScreen } from "@/screens/IngredientsListScreen";
import { IngredientFormScreen } from "@/screens/IngredientFormScreen";
import type { IngredientsStackParamList } from "@/navigation/types";

const Stack = createNativeStackNavigator<IngredientsStackParamList>();

export function IngredientsNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="IngredientsList" component={IngredientsListScreen} options={{ title: "Ingredients" }} />
      <Stack.Screen name="IngredientForm" component={IngredientFormScreen} />
    </Stack.Navigator>
  );
}
