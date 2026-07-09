// @ts-nocheck
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { NavigationContainer, NavigatorScreenParams } from '@react-navigation/native';
import { createStackNavigator, CardStyleInterpolators, TransitionPresets } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../contexts/FirebaseAuthContext';
import { palette } from '../theme/theme';

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import FeedScreen from '../screens/FeedScreen';
import CameraScreen from '../screens/CameraScreen';
import ProfileScreen from '../screens/ProfileScreen';
import GoalDetailScreen from '../screens/GoalDetailScreen';
import AddGoalScreen from '../screens/AddGoalScreen';
import AddMilestoneScreen from '../screens/AddMilestoneScreen';
import EditGoalScreen from '../screens/EditGoalScreen';
import EditMilestoneScreen from '../screens/EditMilestoneScreen';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Feed: undefined;
  Camera: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Auth: undefined;
  Main: NavigatorScreenParams<MainTabParamList> | undefined;
  GoalDetail: { goalId: string };
  AddGoal: undefined;
  AddMilestone: { goalId: string };
  EditGoal: { goalId: string };
  EditMilestone: { goalId: string; milestoneId: string };
};

const Stack = createStackNavigator<RootStackParamList>();
const AuthStack = createStackNavigator<AuthStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const TAB_ITEMS = {
  Home: { label: 'Goals', icon: 'bullseye' },
  Feed: { label: 'Feed', icon: 'stream' },
  Camera: { label: 'Capture', icon: 'camera' },
  Profile: { label: 'Profile', icon: 'user' },
};

const AuthNavigator = () => (
  <AuthStack.Navigator
    screenOptions={{
      headerShown: false,
      cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
    }}
  >
    <AuthStack.Screen name="Login" component={LoginScreen} />
    <AuthStack.Screen name="Register" component={RegisterScreen} />
  </AuthStack.Navigator>
);

const CustomTabBar = ({ state, descriptors, navigation }) => (
  <View style={styles.tabBarShell}>
    <View style={styles.tabBar}>
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const item = TAB_ITEMS[route.name] || { label: route.name, icon: 'circle' };
        const options = descriptors[route.key]?.options || {};

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        const content = (
          <>
            <FontAwesome5
              name={item.icon}
              size={route.name === 'Camera' ? 20 : 17}
              color={isFocused ? '#FFFFFF' : palette.muted}
            />
            {route.name !== 'Camera' && (
              <Text style={[styles.tabLabel, isFocused && styles.activeTabLabel]}>
                {item.label}
              </Text>
            )}
          </>
        );

        return (
          <TouchableOpacity
            key={route.key}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel || item.label}
            testID={options.tabBarTestID}
            onPress={onPress}
            onLongPress={() => navigation.emit({ type: 'tabLongPress', target: route.key })}
            activeOpacity={0.85}
            style={route.name === 'Camera' ? styles.cameraTabButton : styles.tabButton}
          >
            {isFocused ? (
              <LinearGradient
                colors={route.name === 'Camera' ? [palette.coral, palette.amber] : [palette.blue, '#56CCF2']}
                style={route.name === 'Camera' ? styles.cameraTabActive : styles.tabButtonActive}
              >
                {content}
              </LinearGradient>
            ) : (
              <View style={route.name === 'Camera' ? styles.cameraTabInactive : styles.tabButtonInactive}>
                {content}
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  </View>
);

const MainTabNavigator = () => (
  <Tab.Navigator
    tabBar={(props) => <CustomTabBar {...props} />}
    screenOptions={{
      headerShown: false,
      lazy: true,
      tabBarHideOnKeyboard: true,
    }}
  >
    <Tab.Screen name="Home" component={HomeScreen} />
    <Tab.Screen name="Feed" component={FeedScreen} />
    <Tab.Screen name="Camera" component={CameraScreen} />
    <Tab.Screen name="Profile" component={ProfileScreen} />
  </Tab.Navigator>
);

const Navigation = () => {
  const { user, initialized } = useAuth();

  if (!initialized) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: palette.canvas },
          ...TransitionPresets.SlideFromRightIOS,
        }}
      >
        {user ? (
          <>
            <Stack.Screen name="Main" component={MainTabNavigator} />
            <Stack.Screen
              name="GoalDetail"
              component={GoalDetailScreen}
              options={{
                presentation: 'modal',
                gestureEnabled: true,
                cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
              }}
            />
            <Stack.Screen
              name="AddGoal"
              component={AddGoalScreen}
              options={{
                ...TransitionPresets.ModalSlideFromBottomIOS,
                gestureResponseDistance: { vertical: 220 },
              }}
            />
            <Stack.Screen
              name="AddMilestone"
              component={AddMilestoneScreen}
              options={{
                ...TransitionPresets.ModalSlideFromBottomIOS,
                gestureResponseDistance: { vertical: 220 },
              }}
            />
            <Stack.Screen
              name="EditGoal"
              component={EditGoalScreen}
              options={{
                ...TransitionPresets.ModalSlideFromBottomIOS,
                gestureResponseDistance: { vertical: 220 },
              }}
            />
            <Stack.Screen
              name="EditMilestone"
              component={EditMilestoneScreen}
              options={{
                ...TransitionPresets.ModalSlideFromBottomIOS,
                gestureResponseDistance: { vertical: 220 },
              }}
            />
          </>
        ) : (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  tabBarShell: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: Platform.OS === 'ios' ? 22 : 14,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 18,
    elevation: 12,
  },
  tabBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 8,
  },
  tabButton: {
    flex: 1,
    minHeight: 48,
  },
  cameraTabButton: {
    width: 58,
    minHeight: 52,
    marginHorizontal: 4,
  },
  tabButtonInactive: {
    minHeight: 48,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 7,
  },
  tabButtonActive: {
    minHeight: 48,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 7,
    paddingHorizontal: 10,
  },
  cameraTabInactive: {
    minHeight: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F5F9',
  },
  cameraTabActive: {
    minHeight: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: palette.muted,
  },
  activeTabLabel: {
    color: '#FFFFFF',
  },
});

export default Navigation;
