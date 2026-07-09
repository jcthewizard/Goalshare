// @ts-nocheck
import React from 'react';
import {
  Alert,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Avatar } from 'react-native-paper';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../contexts/FirebaseAuthContext';
import { useGoals } from '../contexts/FirebaseGoalContext';
import { FriendsList } from '../components/FriendsList';
import { getGoalStats } from '../utils/goalUtils';
import { palette } from '../theme/theme';

const ProgressBar = ({ label, value, color }) => (
  <View style={styles.progressBlock}>
    <View style={styles.progressLabelRow}>
      <Text style={styles.progressLabel}>{label}</Text>
      <Text style={styles.progressValue}>{value}%</Text>
    </View>
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: `${value}%`, backgroundColor: color }]} />
    </View>
  </View>
);

const StatCard = ({ icon, label, value, color }) => (
  <View style={styles.statCard}>
    <View style={[styles.statIcon, { backgroundColor: color }]}>
      <FontAwesome5 name={icon} size={15} color="#FFFFFF" />
    </View>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const ProfileScreen = () => {
  const { user, logout } = useAuth();
  const { goals } = useGoals();
  const stats = getGoalStats(goals || []);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      Alert.alert('Logout Failed', error instanceof Error ? error.message : 'An error occurred');
    }
  };

  const initials = user?.displayName?.substring(0, 2)?.toUpperCase() || user?.email?.substring(0, 2)?.toUpperCase() || '?';

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <LinearGradient colors={['#17202A', '#2F80ED']} style={styles.header}>
          <View style={styles.avatarFrame}>
            {user?.photoURL ? (
              <Image source={{ uri: user.photoURL }} style={styles.avatarImage} />
            ) : (
              <Avatar.Text size={82} label={initials} color="#FFFFFF" style={styles.avatar} />
            )}
          </View>
          <Text style={styles.name}>{user?.displayName || 'Goalshare User'}</Text>
          <Text style={styles.email}>{user?.email}</Text>
        </LinearGradient>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Progress</Text>
          <View style={styles.statGrid}>
            <StatCard icon="bullseye" label="Goals" value={stats.totalGoals} color={palette.blue} />
            <StatCard icon="check" label="Complete" value={stats.completedGoals} color={palette.green} />
            <StatCard icon="tasks" label="Steps" value={stats.totalSteps} color={palette.coral} />
          </View>

          <View style={styles.progressCard}>
            <ProgressBar label="Goal completion" value={stats.goalCompletionRate} color={palette.blue} />
            <ProgressBar label="Step completion" value={stats.stepCompletionRate} color={palette.green} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Friends</Text>
          <View style={styles.friendsShell}>
            <FriendsList />
          </View>
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <FontAwesome5 name="sign-out-alt" size={15} color={palette.rose} />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.canvas,
  },
  content: {
    paddingBottom: 118,
  },
  header: {
    margin: 18,
    borderRadius: 28,
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  avatarFrame: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.24)',
    marginBottom: 14,
  },
  avatar: {
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  avatarImage: {
    width: 82,
    height: 82,
    borderRadius: 41,
  },
  name: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '900',
  },
  email: {
    color: 'rgba(255,255,255,0.74)',
    fontSize: 14,
    marginTop: 4,
  },
  section: {
    paddingHorizontal: 18,
    marginBottom: 22,
  },
  sectionTitle: {
    color: palette.ink,
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 12,
  },
  statGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
    minHeight: 112,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: palette.border,
    padding: 14,
    justifyContent: 'space-between',
  },
  statIcon: {
    width: 32,
    height: 32,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    color: palette.ink,
    fontSize: 24,
    fontWeight: '900',
  },
  statLabel: {
    color: palette.muted,
    fontSize: 12,
    fontWeight: '700',
  },
  progressCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: palette.border,
  },
  progressBlock: {
    marginBottom: 16,
  },
  progressLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    color: palette.ink,
    fontSize: 14,
    fontWeight: '800',
  },
  progressValue: {
    color: palette.muted,
    fontSize: 14,
    fontWeight: '800',
  },
  progressTrack: {
    height: 9,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: '#EEF2F7',
  },
  progressFill: {
    height: '100%',
    borderRadius: 6,
  },
  friendsShell: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: palette.border,
    paddingVertical: 16,
    overflow: 'hidden',
  },
  logoutButton: {
    marginHorizontal: 18,
    marginTop: 2,
    borderRadius: 18,
    minHeight: 52,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F4C7D3',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logoutText: {
    color: palette.rose,
    fontSize: 15,
    fontWeight: '900',
  },
});

export default ProfileScreen;
