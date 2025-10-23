import React from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import {
  BookOpen,
  Calendar,
  FileText,
  TrendingUp,
  Clock,
  CheckCircle,
} from 'lucide-react-native';
import { Card } from '@/components/Card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { useAuth } from '@/contexts/AuthContext';
import { apiService } from '@/services/api';
import { API_ENDPOINTS } from '@/constants/api';
import { Colors } from '@/constants/colors';
import { DashboardStats } from '@/types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const { data: stats, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: async () => {
      const response = await apiService.get<DashboardStats>(API_ENDPOINTS.STUDENT.DASHBOARD);
      return response.data || {
        enrolledCourses: 0,
        pendingAssignments: 0,
        attendancePercentage: 0,
        recentGrades: 0,
      };
    },
  });

  if (isLoading) {
    return <LoadingSpinner fullScreen message="Loading dashboard..." />;
  }

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + 16 }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={Colors.primary}
          />
        }
      >
        <View style={styles.header}>
          <Text style={styles.greeting}>{getGreeting()}!</Text>
          <Text style={styles.userName}>
            {user?.firstname || user?.email?.split('@')[0] || 'Student'}
          </Text>
        </View>

        <View style={styles.statsGrid}>
          <Card style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: Colors.primary + '20' }]}>
              <BookOpen size={24} color={Colors.primary} strokeWidth={2} />
            </View>
            <Text style={styles.statValue}>{stats?.enrolledCourses || 0}</Text>
            <Text style={styles.statLabel}>Enrolled Courses</Text>
          </Card>

          <Card style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: Colors.warning + '20' }]}>
              <Clock size={24} color={Colors.warning} strokeWidth={2} />
            </View>
            <Text style={styles.statValue}>{stats?.pendingAssignments || 0}</Text>
            <Text style={styles.statLabel}>Pending Tasks</Text>
          </Card>

          <Card style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: Colors.success + '20' }]}>
              <CheckCircle size={24} color={Colors.success} strokeWidth={2} />
            </View>
            <Text style={styles.statValue}>{stats?.attendancePercentage.toFixed(0) || 0}%</Text>
            <Text style={styles.statLabel}>Attendance</Text>
          </Card>

          <Card style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: Colors.secondary + '20' }]}>
              <TrendingUp size={24} color={Colors.secondary} strokeWidth={2} />
            </View>
            <Text style={styles.statValue}>{stats?.recentGrades || 0}</Text>
            <Text style={styles.statLabel}>Recent Grades</Text>
          </Card>
        </View>

        <Card style={styles.quickActionsCard}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActions}>
            <View style={styles.quickAction}>
              <View style={[styles.quickActionIcon, { backgroundColor: Colors.primary + '20' }]}>
                <BookOpen size={20} color={Colors.primary} />
              </View>
              <Text style={styles.quickActionText}>View Courses</Text>
            </View>
            <View style={styles.quickAction}>
              <View style={[styles.quickActionIcon, { backgroundColor: Colors.secondary + '20' }]}>
                <FileText size={20} color={Colors.secondary} />
              </View>
              <Text style={styles.quickActionText}>Assignments</Text>
            </View>
            <View style={styles.quickAction}>
              <View style={[styles.quickActionIcon, { backgroundColor: Colors.success + '20' }]}>
                <Calendar size={20} color={Colors.success} />
              </View>
              <Text style={styles.quickActionText}>Attendance</Text>
            </View>
          </View>
        </Card>

        <Card style={styles.infoCard}>
          <Text style={styles.infoTitle}>Welcome to BIA Campus</Text>
          <Text style={styles.infoText}>
            Stay organized with your courses, track your assignments, and monitor your attendance
            all in one place. Navigate through the tabs to access different sections.
          </Text>
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
  },
  greeting: {
    fontSize: 18,
    color: Colors.text.secondary,
    marginBottom: 4,
  },
  userName: {
    fontSize: 32,
    fontWeight: '700' as const,
    color: Colors.text.primary,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    minWidth: '47%',
    alignItems: 'center',
    paddingVertical: 20,
  },
  statIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: Colors.text.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
  quickActionsCard: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.text.primary,
    marginBottom: 16,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  quickAction: {
    alignItems: 'center',
    gap: 8,
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickActionText: {
    fontSize: 12,
    color: Colors.text.primary,
    fontWeight: '500' as const,
  },
  infoCard: {
    backgroundColor: Colors.primaryLight + '10',
    borderColor: Colors.primaryLight + '30',
    borderWidth: 1,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.text.primary,
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: Colors.text.secondary,
    lineHeight: 20,
  },
});
