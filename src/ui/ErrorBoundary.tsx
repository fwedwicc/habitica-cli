import React from "react";
import { Box, Text } from "ink";

interface State {
  error: Error | null;
}

export class ErrorBoundary extends React.Component<React.PropsWithChildren, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <Box flexDirection="column" borderStyle="round" borderColor="red" paddingX={2} paddingY={1}>
          <Text bold color="red">
            Something went wrong
          </Text>
          <Text>{this.state.error.message}</Text>
        </Box>
      );
    }
    return this.props.children;
  }
}
