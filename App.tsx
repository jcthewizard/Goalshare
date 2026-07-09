import { GestureHandlerRootView } from 'react-native-gesture-handler';

import React from 'react';
import { Provider as PaperProvider } from 'react-native-paper';
import Navigation from './src/navigation';
import { AuthProvider } from './src/contexts/FirebaseAuthContext';
import { GoalProvider } from './src/contexts/FirebaseGoalContext';
import { StatusBar, LogBox } from 'react-native';
import { SocialProvider } from './src/contexts/SocialContext';
import { theme } from './src/theme/theme';

// Ignore specific warnings for animation
LogBox.ignoreLogs([
  'ViewPropTypes will be removed from React Native',
  'Animated: `useNativeDriver` was not specified'
]);

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <GoalProvider>
          <SocialProvider>
            <PaperProvider theme={theme}>
              <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} animated={true} />
              <Navigation />
            </PaperProvider>
          </SocialProvider>
        </GoalProvider>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}
