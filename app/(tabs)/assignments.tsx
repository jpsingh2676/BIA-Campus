import React from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { FileText, Calendar, CheckCircle, Clock } from 'lucide-react-native';
import { Card } from '@/components/Card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { apiService } from '@/services/api';
import { API_ENDPOINTS } from '@/constants/api';
import { Colors } from '@/constants/colors';
import { Assignment, AssignmentSubmission } from '@/types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface AssignmentWithSubmission extends Assignment {
  submission?: AssignmentSubmission;
}

export default function AssignmentsScreen() {
  const insets = useSafeAreaInsets();
  
  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['assignments'],
    queryFn: async () => {
      const response = await apiService.get<AssignmentWithSubmission[]>(API_ENDPOINTS.STUDENT.ASSIGNMENTS);
      return response.data || [];
    },
  });

  if (isLoading) {
    return <LoadingSpinner fullScreen message="Loading assignments..." />;
  }

  const isOverdue = (dueDate: string) => {
    return new Date(dueDate) < new Date();
  };

  const getStatusInfo = (assignment: AssignmentWithSubmission) => {
    if (!assignment.submission) {
      if (isOverdue(assignment.due_date)) {
        return { text: 'Overdue', color: Colors.error };
      }
      return { text: 'Pending', color: Colors.warning };
    }
    
    switch (assignment.submission.submission_status) {
      case 'Submitted':
      case 'Late':
        return { text: 'Submitted', color: Colors.info };
      case 'Graded':
        return { text: 'Graded', color: Colors.success };
      case 'Resubmitted':
        return { text: 'Resubmitted', color: Colors.info };
      default:
        return { text: 'Not Submitted', color: Colors.text.secondary };
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + 16 }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Assignments</Text>
        <Text style={styles.subtitle}>View and submit your assignments</Text>
      </View>

      <FlatList
        data={data}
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
            <FileText size={64} color={Colors.text.disabled} strokeWidth={1.5} />
            <Text style={styles.emptyTitle}>No Assignments</Text>
            <Text style={styles.emptyText}>You don&apos;t have any assignments at the moment.</Text>
          </View>
        }
        renderItem={({ item }) => {
          const statusInfo = getStatusInfo(item);
          const dueDate = new Date(item.due_date);

          return (
            <Card style={styles.assignmentCard}>
              <View style={styles.assignmentHeader}>
                <View style={styles.iconContainer}>
                  <FileText size={24} color={Colors.primary} />
                </View>
                <View style={styles.assignmentInfo}>
                  <Text style={styles.assignmentTitle} numberOfLines={2}>
                    {item.title}
                  </Text>
                  <View style={styles.dueContainer}>
                    <Calendar size={14} color={Colors.text.secondary} />
                    <Text style={styles.dueText}>
                      Due: {dueDate.toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </Text>
                  </View>
                </View>
              </View>

              {item.description && (
                <Text style={styles.description} numberOfLines={2}>
                  {item.description}
                </Text>
              )}

              <View style={styles.footer}>
                {item.total_points && (
                  <View style={styles.pointsContainer}>
                    <Text style={styles.pointsText}>
                      {item.submission?.grade || '—'} / {item.total_points} pts
                    </Text>
                  </View>
                )}
                <View style={[styles.statusBadge, { backgroundColor: statusInfo.color + '20' }]}>
                  {item.submission?.submission_status === 'Graded' ? (
                    <CheckCircle size={16} color={statusInfo.color} />
                  ) : (
                    <Clock size={16} color={statusInfo.color} />
                  )}
                  <Text style={[styles.statusText, { color: statusInfo.color }]}>
                    {statusInfo.text}
                  </Text>
                </View>
              </View>
            </Card>
          );
        }}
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
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  assignmentCard: {
    marginBottom: 16,
  },
  assignmentHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: Colors.primaryLight + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  assignmentInfo: {
    flex: 1,
  },
  assignmentTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.text.primary,
    marginBottom: 6,
  },
  dueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dueText: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  description: {
    fontSize: 14,
    color: Colors.text.secondary,
    lineHeight: 20,
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pointsContainer: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: 8,
  },
  pointsText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.text.primary,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600' as const,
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
