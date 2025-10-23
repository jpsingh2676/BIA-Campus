import React from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Calendar as CalendarIcon, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react-native';
import { Card } from '@/components/Card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { apiService } from '@/services/api';
import { API_ENDPOINTS } from '@/constants/api';
import { Colors } from '@/constants/colors';
import { Attendance, AttendanceSummary } from '@/types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function AttendanceScreen() {
  const insets = useSafeAreaInsets();
  
  const { data: summary } = useQuery({
    queryKey: ['attendanceSummary'],
    queryFn: async () => {
      const response = await apiService.get<AttendanceSummary>(API_ENDPOINTS.STUDENT.ATTENDANCE_SUMMARY);
      return response.data;
    },
  });

  const { data: attendance, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['attendance'],
    queryFn: async () => {
      const response = await apiService.get<Attendance[]>(API_ENDPOINTS.STUDENT.ATTENDANCE);
      return response.data || [];
    },
  });

  if (isLoading) {
    return <LoadingSpinner fullScreen message="Loading attendance..." />;
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Present':
        return <CheckCircle size={20} color={Colors.status.present} />;
      case 'Absent':
        return <XCircle size={20} color={Colors.status.absent} />;
      case 'Late':
        return <Clock size={20} color={Colors.status.late} />;
      case 'Excused':
        return <AlertCircle size={20} color={Colors.status.excused} />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Present':
        return Colors.status.present;
      case 'Absent':
        return Colors.status.absent;
      case 'Late':
        return Colors.status.late;
      case 'Excused':
        return Colors.status.excused;
      default:
        return Colors.text.secondary;
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + 16 }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Attendance</Text>
        <Text style={styles.subtitle}>Track your class attendance</Text>
      </View>

      {summary && (
        <Card style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Attendance Summary</Text>
          <View style={styles.summaryStats}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{summary.percentage.toFixed(1)}%</Text>
              <Text style={styles.statLabel}>Overall</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: Colors.status.present }]}>{summary.present}</Text>
              <Text style={styles.statLabel}>Present</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: Colors.status.absent }]}>{summary.absent}</Text>
              <Text style={styles.statLabel}>Absent</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: Colors.status.late }]}>{summary.late}</Text>
              <Text style={styles.statLabel}>Late</Text>
            </View>
          </View>
        </Card>
      )}

      <FlatList
        data={attendance}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={Colors.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <CalendarIcon size={64} color={Colors.text.disabled} strokeWidth={1.5} />
            <Text style={styles.emptyTitle}>No Attendance Records</Text>
            <Text style={styles.emptyText}>Your attendance records will appear here.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <Card style={styles.attendanceCard}>
            <View style={styles.attendanceHeader}>
              <View style={styles.dateContainer}>
                <Text style={styles.dateText}>
                  {item.attendance_date ? new Date(item.attendance_date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  }) : 'N/A'}
                </Text>
              </View>
              <View style={styles.statusContainer}>
                {getStatusIcon(item.status || 'Unknown')}
                <Text style={[styles.statusText, { color: getStatusColor(item.status || 'Unknown') }]}>
                  {item.status || 'Unknown'}
                </Text>
              </View>
            </View>
            {item.notes && (
              <Text style={styles.notesText}>{item.notes}</Text>
            )}
          </Card>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: '700' as const,
    color: Colors.text.primary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.text.secondary,
  },
  summaryCard: {
    marginHorizontal: 20,
    marginBottom: 16,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text.primary,
    marginBottom: 16,
  },
  summaryStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: Colors.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.text.secondary,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  attendanceCard: {
    marginBottom: 12,
  },
  attendanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateContainer: {
    flex: 1,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text.primary,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600' as const,
  },
  notesText: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginTop: 8,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600' as const,
    color: Colors.text.primary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});
