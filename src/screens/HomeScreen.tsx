// @ts-nocheck
import React, { useMemo, useState, useCallback } from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { ActivityIndicator, FAB, IconButton, Menu } from 'react-native-paper';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { StackScreenProps } from '@react-navigation/stack';
import { format, formatDistanceToNow } from 'date-fns';
import { MainTabParamList } from '../navigation';
import { useAuth } from '../contexts/FirebaseAuthContext';
import { useGoals } from '../contexts/FirebaseGoalContext';
import { Goal } from '../types';
import { goalGradients, palette } from '../theme/theme';
import {
  getGoalProgress,
  getGoalStats,
  getLatestActivityDate,
  sortCompletedGoals,
  sortGoalsForHome,
  toDate,
} from '../utils/goalUtils';

type Props = StackScreenProps<MainTabParamList, 'Home'>;

const firstName = (name?: string | null) => {
  if (!name) return 'there';
  return name.trim().split(/\s+/)[0] || 'there';
};

const formatTargetDate = (goal: Goal) => {
  const date = toDate(goal.targetDate);
  return date ? format(date, 'MMM d, yyyy') : 'No target date';
};

const StatPill = ({ label, value, color }) => (
  <View style={styles.statPill}>
    <View style={[styles.statDot, { backgroundColor: color }]} />
    <View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  </View>
);

function HomeScreen({ navigation }: Props): React.ReactElement {
  const { goals, getGoals, deleteGoal, updateGoal, loading } = useGoals();
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [menuGoalId, setMenuGoalId] = useState<string | null>(null);
  const [showCompleted, setShowCompleted] = useState(false);

  const activeGoals = useMemo(() => sortGoalsForHome(goals || []), [goals]);
  const completedGoals = useMemo(() => sortCompletedGoals(goals || []), [goals]);
  const stats = useMemo(() => getGoalStats(goals || []), [goals]);

  useFocusEffect(
    useCallback(() => {
      getGoals();
    }, []),
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await getGoals();
    } finally {
      setRefreshing(false);
    }
  };

  const closeMenu = () => setMenuGoalId(null);

  const handleDeleteGoal = (goal: Goal): void => {
    closeMenu();
    Alert.alert(
      'Delete Goal',
      `Delete "${goal.title}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteGoal(goal.id);
            } catch (error) {
              Alert.alert('Error', 'Failed to delete goal. Please try again.');
            }
          },
        },
      ],
    );
  };

  const handleCompleteGoal = (goal: Goal): void => {
    closeMenu();
    Alert.alert(
      'Complete Goal',
      `Mark "${goal.title}" as completed?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Complete',
          onPress: async () => {
            try {
              await updateGoal(goal.id, {
                isCompleted: true,
                completed: true,
                completedDate: new Date(),
              });
            } catch (error) {
              Alert.alert('Error', 'Failed to complete goal. Please try again.');
            }
          },
        },
      ],
    );
  };

  const handleRestoreGoal = async (goal: Goal) => {
    try {
      await updateGoal(goal.id, {
        isCompleted: false,
        completed: false,
        completedDate: null,
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to restore goal. Please try again.');
    }
  };

  const handleTogglePin = async (goal: Goal) => {
    closeMenu();
    try {
      await updateGoal(goal.id, { isPinned: !goal.isPinned });
    } catch (error) {
      Alert.alert('Error', 'Failed to update pin. Please try again.');
    }
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.titleRow}>
        <View>
          <Text style={styles.kicker}>Goalshare</Text>
          <Text style={styles.greeting}>Hi, {firstName(user?.displayName)}</Text>
        </View>
        <TouchableOpacity style={styles.profileButton} onPress={() => navigation.navigate('Profile')}>
          <FontAwesome5 name="user" size={16} color={palette.blue} />
        </TouchableOpacity>
      </View>

      <LinearGradient colors={['#17202A', '#2F80ED']} style={styles.summaryCard}>
        <View style={styles.summaryText}>
          <Text style={styles.summaryTitle}>{stats.stepCompletionRate}% step completion</Text>
          <Text style={styles.summarySubtitle}>
            {stats.completedSteps} of {stats.totalSteps} steps done across {stats.totalGoals} goals.
          </Text>
        </View>
        <View style={styles.summaryBadge}>
          <Text style={styles.summaryBadgeText}>{stats.activeGoals}</Text>
          <Text style={styles.summaryBadgeLabel}>active</Text>
        </View>
      </LinearGradient>

      <View style={styles.statsRow}>
        <StatPill label="Active" value={stats.activeGoals} color={palette.blue} />
        <StatPill label="Completed" value={stats.completedGoals} color={palette.green} />
        <StatPill label="Goal rate" value={`${stats.goalCompletionRate}%`} color={palette.coral} />
      </View>

      <View style={styles.sectionHeadingRow}>
        <Text style={styles.sectionTitle}>Current Goals</Text>
        {loading && !refreshing ? <ActivityIndicator size="small" color={palette.blue} /> : null}
      </View>
    </View>
  );

  const renderGoal = ({ item, index }: { item: Goal; index: number }) => {
    const progress = getGoalProgress(item);
    const latestActivity = getLatestActivityDate(item);
    const gradient = goalGradients[index % goalGradients.length];

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => navigation.navigate('GoalDetail', { goalId: item.id })}
        style={styles.goalCard}
      >
        <View style={styles.goalCardTopRow}>
          <LinearGradient colors={gradient} style={styles.goalIcon}>
            <FontAwesome5 name={item.isPinned ? 'thumbtack' : 'flag'} size={16} color="#FFFFFF" />
          </LinearGradient>

          <View style={styles.goalTitleWrap}>
            <Text style={styles.goalTitle} numberOfLines={2}>{item.title}</Text>
            <Text style={styles.goalMeta}>
              {formatTargetDate(item)} - active {formatDistanceToNow(latestActivity)} ago
            </Text>
          </View>

          <Menu
            visible={menuGoalId === item.id}
            onDismiss={closeMenu}
            anchor={
              <IconButton
                icon="dots-horizontal"
                size={22}
                iconColor={palette.muted}
                onPress={() => setMenuGoalId(item.id)}
              />
            }
          >
            <Menu.Item onPress={() => handleCompleteGoal(item)} title="Complete" leadingIcon="check-circle-outline" />
            <Menu.Item onPress={() => navigation.navigate('EditGoal', { goalId: item.id })} title="Edit" leadingIcon="pencil-outline" />
            <Menu.Item onPress={() => handleTogglePin(item)} title={item.isPinned ? 'Unpin' : 'Pin'} leadingIcon="pin-outline" />
            <Menu.Item onPress={() => handleDeleteGoal(item)} title="Delete" leadingIcon="trash-can-outline" />
          </Menu>
        </View>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress.percentage}%`, backgroundColor: gradient[0] }]} />
        </View>

        <View style={styles.goalFooter}>
          <Text style={styles.goalFooterText}>{progress.completed}/{progress.total} steps</Text>
          <Text style={styles.goalFooterPercent}>{progress.percentage}%</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderCompletedSection = () => {
    if (completedGoals.length === 0) return null;

    return (
      <View style={styles.completedSection}>
        <TouchableOpacity style={styles.completedHeader} onPress={() => setShowCompleted((value) => !value)}>
          <Text style={styles.completedTitle}>Completed Goals ({completedGoals.length})</Text>
          <Ionicons name={showCompleted ? 'chevron-up' : 'chevron-down'} size={20} color={palette.muted} />
        </TouchableOpacity>

        {showCompleted && completedGoals.map((goalItem) => {
          const completedDate = toDate(goalItem.completedDate);
          return (
            <View key={goalItem.id} style={styles.completedCard}>
              <View style={styles.completedIcon}>
                <FontAwesome5 name="check" size={13} color="#FFFFFF" />
              </View>
              <View style={styles.completedTextWrap}>
                <Text style={styles.completedGoalTitle}>{goalItem.title}</Text>
                <Text style={styles.completedGoalMeta}>
                  {completedDate ? `Completed ${format(completedDate, 'MMM d, yyyy')}` : 'Completed'}
                </Text>
              </View>
              <TouchableOpacity style={styles.restoreButton} onPress={() => handleRestoreGoal(goalItem)}>
                <Text style={styles.restoreButtonText}>Restore</Text>
              </TouchableOpacity>
            </View>
          );
        })}
      </View>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <FontAwesome5 name="flag-checkered" size={28} color={palette.blue} />
      </View>
      <Text style={styles.emptyTitle}>No active goals</Text>
      <Text style={styles.emptyText}>Create a goal, add a few steps, then capture progress as you go.</Text>
      <TouchableOpacity style={styles.emptyButton} onPress={() => navigation.navigate('AddGoal')}>
        <Text style={styles.emptyButtonText}>Create Goal</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={activeGoals}
        renderItem={renderGoal}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderCompletedSection}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={palette.blue}
            colors={[palette.blue]}
          />
        }
      />

      <FAB
        icon="plus"
        label="Goal"
        color="#FFFFFF"
        style={styles.fab}
        onPress={() => navigation.navigate('AddGoal')}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.canvas,
  },
  listContent: {
    padding: 18,
    paddingBottom: 120,
  },
  header: {
    marginBottom: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  kicker: {
    fontSize: 13,
    fontWeight: '800',
    color: palette.blue,
    textTransform: 'uppercase',
    letterSpacing: 0,
  },
  greeting: {
    marginTop: 4,
    fontSize: 30,
    fontWeight: '800',
    color: palette.ink,
  },
  profileButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: palette.border,
  },
  summaryCard: {
    borderRadius: 24,
    padding: 20,
    minHeight: 132,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  summaryText: {
    flex: 1,
    paddingRight: 16,
  },
  summaryTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 8,
  },
  summarySubtitle: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 14,
    lineHeight: 20,
  },
  summaryBadge: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.24)',
  },
  summaryBadgeText: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '900',
  },
  summaryBadgeLabel: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 12,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 22,
  },
  statPill: {
    flex: 1,
    minHeight: 70,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: palette.border,
    padding: 12,
    justifyContent: 'space-between',
  },
  statDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statValue: {
    color: palette.ink,
    fontSize: 18,
    fontWeight: '800',
  },
  statLabel: {
    color: palette.muted,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  sectionHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: palette.ink,
  },
  goalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#101828',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 2,
  },
  goalCardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  goalIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  goalTitleWrap: {
    flex: 1,
  },
  goalTitle: {
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '800',
    color: palette.ink,
  },
  goalMeta: {
    marginTop: 4,
    color: palette.muted,
    fontSize: 12,
    lineHeight: 17,
  },
  progressTrack: {
    height: 9,
    borderRadius: 6,
    backgroundColor: '#EEF2F7',
    overflow: 'hidden',
    marginTop: 16,
  },
  progressFill: {
    height: '100%',
    borderRadius: 6,
  },
  goalFooter: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  goalFooterText: {
    color: palette.muted,
    fontSize: 13,
    fontWeight: '600',
  },
  goalFooterPercent: {
    color: palette.ink,
    fontSize: 13,
    fontWeight: '800',
  },
  completedSection: {
    marginTop: 12,
  },
  completedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  completedTitle: {
    color: palette.ink,
    fontSize: 17,
    fontWeight: '800',
  },
  completedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: palette.border,
  },
  completedIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.green,
    marginRight: 12,
  },
  completedTextWrap: {
    flex: 1,
  },
  completedGoalTitle: {
    color: palette.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  completedGoalMeta: {
    marginTop: 2,
    color: palette.muted,
    fontSize: 12,
  },
  restoreButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
  },
  restoreButtonText: {
    color: palette.blue,
    fontSize: 12,
    fontWeight: '800',
  },
  emptyState: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 46,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: '#EAF3FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: palette.ink,
  },
  emptyText: {
    marginTop: 8,
    color: palette.muted,
    fontSize: 15,
    lineHeight: 21,
    textAlign: 'center',
  },
  emptyButton: {
    marginTop: 18,
    backgroundColor: palette.blue,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  fab: {
    position: 'absolute',
    right: 18,
    bottom: 96,
    backgroundColor: palette.coral,
  },
});

export default HomeScreen;
