import React from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, Clock, Users } from 'lucide-react-native';
import { Card } from '@/components/Card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { apiService } from '@/services/api';
import { API_ENDPOINTS } from '@/constants/api';
import { Colors } from '@/constants/colors';
import { Course, Enrollment } from '@/types';

interface EnrollmentWithCourse extends Enrollment {
  course: Course;
}

export default function CoursesScreen() {
  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['studentCourses'],
    queryFn: async () => {
      const response = await apiService.get<EnrollmentWithCourse[]>(API_ENDPOINTS.STUDENT.COURSES);
      return response.data || [];
    },
  });

  if (isLoading) {
    return <LoadingSpinner fullScreen message="Loading courses..." />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Courses</Text>
        <Text style={styles.subtitle}>Enrolled courses for this semester</Text>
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
            <BookOpen size={64} color={Colors.text.disabled} strokeWidth={1.5} />
            <Text style={styles.emptyTitle}>No Courses Yet</Text>
            <Text style={styles.emptyText}>
              You haven&apos;t enrolled in any courses. Contact the administration for enrollment.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <Card style={styles.courseCard}>
            <View style={styles.courseHeader}>
              <View style={styles.courseIcon}>
                <BookOpen size={24} color={Colors.primary} />
              </View>
              <View style={styles.courseInfo}>
                <Text style={styles.courseName} numberOfLines={2}>
                  {item.course.course_name}
                </Text>
                {item.course.course_code && (
                  <Text style={styles.courseCode}>{item.course.course_code}</Text>
                )}
              </View>
            </View>

            <View style={styles.courseMeta}>
              {item.course.duration && (
                <View style={styles.metaItem}>
                  <Clock size={16} color={Colors.text.secondary} />
                  <Text style={styles.metaText}>{item.course.duration}</Text>
                </View>
              )}
              {item.course.credits && (
                <View style={styles.metaItem}>
                  <Users size={16} color={Colors.text.secondary} />
                  <Text style={styles.metaText}>{item.course.credits} Credits</Text>
                </View>
              )}
            </View>

            <View style={styles.statusContainer}>
              <View
                style={[
                  styles.statusBadge,
                  item.status === 'Enrolled' && styles.statusEnrolled,
                  item.status === 'Completed' && styles.statusCompleted,
                ]}
              >
                <Text style={styles.statusText}>{item.status}</Text>
              </View>
            </View>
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
    paddingTop: 60,
    paddingBottom: 20,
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
  courseCard: {
    marginBottom: 16,
  },
  courseHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  courseIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: Colors.primaryLight + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  courseInfo: {
    flex: 1,
  },
  courseName: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.text.primary,
    marginBottom: 4,
  },
  courseCode: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  courseMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  statusEnrolled: {
    backgroundColor: Colors.info + '20',
  },
  statusCompleted: {
    backgroundColor: Colors.success + '20',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.text.primary,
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
