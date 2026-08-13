import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { DashboardScreen } from "@/screens/DashboardScreen";
import { SettingsScreen } from "@/screens/SettingsScreen";
import { IngredientsNavigator } from "@/navigation/IngredientsNavigator";
import { RecipesNavigator } from "@/navigation/RecipesNavigator";
import type { AppTabParamList } from "@/navigation/types";

const Tab = createBottomTabNavigator<AppTabParamList>();

const ICONS: Record<keyof AppTabParamList, keyof typeof Ionicons.glyphMap> = {
  Dashboard: "stats-chart",
  RecipesTab: "book",
  IngredientsTab: "nutrition",
  Settings: "settings",
};

export function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={ICONS[route.name as keyof AppTabParamList]} size={size} color={color} />
        ),
        tabBarActiveTintColor: "#b5651d",
        tabBarInactiveTintColor: "#8a7a68",
        headerShown: false,
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ headerShown: true, title: "Dashboard" }} />
      <Tab.Screen name="RecipesTab" component={RecipesNavigator} options={{ title: "Recipes" }} />
      <Tab.Screen name="IngredientsTab" component={IngredientsNavigator} options={{ title: "Ingredients" }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ headerShown: true, title: "Settings" }} />
    </Tab.Navigator>
  );
}
