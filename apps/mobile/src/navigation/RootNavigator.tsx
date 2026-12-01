import { NavigationContainer } from "@react-navigation/native";
import { ActivityIndicator, View } from "react-native";
import { useSession } from "@/lib/session";
import { AuthNavigator } from "@/navigation/AuthNavigator";
import { AppTabs } from "@/navigation/AppTabs";
import { OnboardingScreen } from "@/screens/OnboardingScreen";

export function RootNavigator() {
  const { loading, user, kitchen } = useSession();

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator color="#b5651d" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {!user ? <AuthNavigator /> : !kitchen ? <OnboardingScreen /> : <AppTabs />}
    </NavigationContainer>
  );
}
