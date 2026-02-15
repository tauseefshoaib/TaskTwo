import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import * as Progress from 'react-native-progress';

type TodoProgressProps = {
  completedCount: number;
  totalCount: number;
  completionRatio: number;
};

export function TodoProgress({
  completedCount,
  totalCount,
  completionRatio,
}: TodoProgressProps) {
  return (
    <View style={styles.progressCard}>
      <View style={styles.progressHeader}>
        <Text style={styles.progressTitle}>Completion Progress</Text>
        <Text style={styles.progressValue}>{Math.round(completionRatio * 100)}%</Text>
      </View>
      <Progress.Bar
        progress={completionRatio}
        width={null}
        height={10}
        borderWidth={0}
        borderRadius={999}
        color="#0B63F6"
        unfilledColor="#E4E7EC"
      />
      <Text style={styles.progressMeta}>
        {completedCount} of {totalCount} task{totalCount === 1 ? '' : 's'} completed
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  progressCard: {
    marginTop: 14,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E4E7EC',
    backgroundColor: '#FFFFFF',
    gap: 8,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressTitle: {
    fontSize: 14,
    color: '#344054',
    fontWeight: '600',
  },
  progressValue: {
    fontSize: 14,
    color: '#0B63F6',
    fontWeight: '700',
  },
  progressMeta: {
    fontSize: 13,
    color: '#667085',
  },
});
