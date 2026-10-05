import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { getDeletedTasks, restoreTask } from '../db/tasks';
import { formatDateLabel, formatDateTimeLabel, formatTimeLabel } from '../lib/date';
import { TranslationKey } from '../lib/i18n';
import { ThemeColors } from '../lib/theme';
import { DeletedTask } from '../types/task';

export default function DeletedTasksScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { t } = useLanguage();
  const styles = createStyles(colors);
  const [deletedTasks, setDeletedTasks] = useState<DeletedTask[]>([]);

  const loadDeletedTasks = useCallback(async () => {
    try {
      const tasks = await getDeletedTasks();
      setDeletedTasks(tasks);
    } catch (error) {
      Alert.alert(t('alert.loadErrorTitle'), t('alert.loadErrorMessage'));
    }
  }, [t]);

  useFocusEffect(
    useCallback(() => {
      loadDeletedTasks();
    }, [loadDeletedTasks])
  );

  const handleRestore = (id: string) => {
    Alert.alert(t('alert.confirmRestoreTitle'), t('alert.confirmRestoreMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('deletedTasks.restore'),
        onPress: async () => {
          try {
            await restoreTask(id);
            await loadDeletedTasks();
          } catch (error) {
            Alert.alert(t('alert.restoreErrorTitle'), t('alert.restoreErrorMessage'));
          }
        },
      },
    ]);
  };

  return (
    <ScrollView style={[styles.container, { paddingTop: insets.top + 44 }]}>
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()} accessibilityLabel={t('common.back')}>
          <Ionicons name="chevron-back" size={20} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>{t('deletedTasks.title')}</Text>
        <View style={styles.headerSpacer} />
      </View>

      {deletedTasks.length === 0 ? (
        <Text style={styles.emptyText}>{t('deletedTasks.empty')}</Text>
      ) : (
        <View style={styles.list}>
          {deletedTasks.map((task) => (
            <DeletedTaskCard key={task.id} task={task} colors={colors} onRestore={handleRestore} />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

function DeletedTaskCard({
  task,
  colors,
  onRestore,
}: {
  task: DeletedTask;
  colors: ThemeColors;
  onRestore: (id: string) => void;
}) {
  const { t } = useLanguage();
  const styles = createStyles(colors);

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{task.title}</Text>
      {task.description ? <Text style={styles.cardDescription}>{task.description}</Text> : null}

      <View style={styles.infoRows}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>{t('card.start')}:</Text>
          <Text style={styles.infoValue}>
            {formatDateLabel(task.startDate, t('common.noDate'))} · {formatTimeLabel(task.startTime, t('common.noTime'))}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>{t('card.due')}:</Text>
          <Text style={styles.infoValue}>{formatDateLabel(task.dueDate, t('common.noDate'))}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>{t('card.status')}:</Text>
          <Text style={styles.infoValue}>{t(`status.${task.status}` as TranslationKey)}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>{t('card.priority')}:</Text>
          <Text style={styles.infoValue}>{t(`priority.${task.priority}` as TranslationKey)}</Text>
        </View>
      </View>

      <View style={styles.divider} />

      <Text style={styles.deletedAt}>
        {t('deletedTasks.deletedAt')}: {formatDateTimeLabel(task.deletedAt)}
      </Text>

      <Pressable style={styles.restoreButton} onPress={() => onRestore(task.id)}>
        <Ionicons name="refresh-outline" size={16} color={colors.outlineButtonText} />
        <Text style={styles.restoreButtonText}>{t('deletedTasks.restore')}</Text>
      </Pressable>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { flex: 1, padding: 16, backgroundColor: colors.background },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 16,
    },
    backButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerSpacer: { width: 36 },
    title: { fontSize: 18, fontWeight: '700', color: colors.text },
    emptyText: { textAlign: 'center', color: colors.mutedText, paddingVertical: 16 },
    list: { gap: 12 },
    card: {
      backgroundColor: colors.card,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      padding: 16,
      gap: 10,
    },
    cardTitle: { fontSize: 17, fontWeight: '700', color: colors.text },
    cardDescription: { color: colors.mutedText },
    infoRows: { gap: 6 },
    infoRow: { flexDirection: 'row', gap: 6, alignItems: 'center' },
    infoLabel: { color: colors.mutedText, fontWeight: '600' },
    infoValue: { color: colors.text },
    divider: { height: 1, backgroundColor: colors.divider },
    deletedAt: { color: colors.dangerText, fontWeight: '600', fontSize: 13 },
    restoreButton: {
      flexDirection: 'row',
      backgroundColor: colors.outlineButtonBackground,
      borderWidth: 1,
      borderColor: colors.outlineButtonBorder,
      borderRadius: 10,
      paddingVertical: 10,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
    },
    restoreButtonText: { color: colors.outlineButtonText, fontWeight: '600' },
  });
}
