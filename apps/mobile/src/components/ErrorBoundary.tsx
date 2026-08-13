import { Component, type ReactNode } from "react";
import { Text, View } from "react-native";
import { Button } from "@/components/Button";

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

/**
 * Without this, an uncaught render error anywhere in the tree leaves the
 * user on a fully blank, unrecoverable screen (React's default behavior).
 * This must be a class component — React has no hook equivalent for
 * componentDidCatch/getDerivedStateFromError.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: { componentStack: string }) {
    // eslint-disable-next-line no-console
    console.error("Uncaught error in component tree:", error, info.componentStack);
  }

  reset = () => this.setState({ error: null });

  render() {
    if (this.state.error) {
      return (
        <View className="flex-1 items-center justify-center bg-background px-6">
          <Text className="text-lg font-semibold text-foreground">Something went wrong</Text>
          <Text className="mt-2 text-center text-sm text-muted">
            An unexpected error occurred. Try again — if it keeps happening, restart the app.
          </Text>
          <View className="mt-4">
            <Button title="Try again" onPress={this.reset} />
          </View>
        </View>
      );
    }

    return this.props.children;
  }
}
