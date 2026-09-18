import { Ionicons } from '@expo/vector-icons';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import React, { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { TASK_PRIORITIES } from '../constants/priorities';
import { TASK_STATUSES } from '../constants/statuses';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { normalizeDateInput, normalizeTimeInput } from '../lib/date';
import { ThemeColors } from '../lib/theme';
import { TranslationKey } from '../lib/i18n';
import { TaskPriority, TaskStatus } from '../types/task';

type PickerField = 'startDate' | 'startTime' | 'dueDate';

function parseDateValue(raw: string): Date {
  const iso = normalizeDateInput(raw);
  if (!iso) return new Date();
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function parseTimeValue(raw: string): Date {
  const normalized = normalizeTimeInput(raw);
  const date = new Date();
  if (!normalized) return date;
  const [hours, minutes] = normalized.split(':').map(Number);
  date.setHours(hours, minutes, 0, 0);
  return date;
}

function formatDateValue(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

function formatTimeValue(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export interface TaskFormValue {
  title: string;
  description: string;
  startDate: string;
  startTime: string;
  dueDate: string;
  priority: TaskPriority;
  status: TaskStatus;
}

interface TaskFormProps {
  value: TaskFormValue;
  onChange: (value: TaskFormValue) => void;
  onSubmit: () => void;
  submitLabel: string;
}

export default function TaskForm({ value, onChange, onSubmit, submitLabel }: TaskFormProps) {
  const { colors, theme } = useTheme();
  const { t } = useLanguage();
  const styles = createStyles(colors);
  const [activePicker, setActivePicker] = useState<PickerField | null>(null);

  const setField = <K extends keyof TaskFormValue>(field: K, fieldValue: TaskFormValue[K]) => {
    onChange({ ...value, [field]: fieldValue });
  };

  const getPickerValue = (field: PickerField) =>
    field === 'startTime' ? parseTimeValue(value.startTime) : parseDateValue(value[field]);

  const handlePickerChange = (field: PickerField) => (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setActivePicker(null);
    }
    if (event.type === 'dismissed' || !selectedDate) return;
    setField(field, field === 'startTime' ? formatTimeValue(selectedDate) : formatDateValue(selectedDate));
  };

  return (
    <View style={styles.box}>
      <Text style={styles.fieldLabel}>{t('form.title')}</Text>
      <TextInput
        value={value.title}
        onChangeText={(text) => setField('title', text)}
        placeholder={t('form.titlePlaceholder')}
        placeholderTextColor={colors.mutedText}
        style={styles.input}
      />

      <Text style={styles.fieldLabel}>{t('form.description')}</Text>
      <TextInput
        value={value.description}
        onChangeText={(text) => setField('description', text)}
        placeholder={t('form.descriptionPlaceholder')}
        placeholderTextColor={colors.mutedText}
        style={[styles.input, styles.textArea]}
        multiline
      />

      <View style={styles.row}>
        <View style={styles.rowField}>
          <Text style={styles.fieldLabel}>{t('form.startDateLabel')}</Text>
          <View style={styles.inputIconWrapper}>
            <TextInput
              value={value.startDate}
              onChangeText={(text) => setField('startDate', text)}
              placeholder={t('form.startDatePlaceholder')}
              placeholderTextColor={colors.mutedText}
              style={[styles.input, styles.inputWithIcon]}
            />
            <Pressable
              onPress={() => setActivePicker('startDate')}
              style={styles.inputIcon}
              hitSlop={8}
            >
              <Ionicons name="calendar-outline" size={18} color={colors.mutedText} />
            </Pressable>
          </View>
        </View>
        <View style={styles.rowField}>
          <Text style={styles.fieldLabel}>{t('form.startTimeLabel')}</Text>
          <View style={styles.inputIconWrapper}>
            <TextInput
              value={value.startTime}
              onChangeText={(text) => setField('startTime', text)}
              placeholder={t('form.startTimePlaceholder')}
              placeholderTextColor={colors.mutedText}
              style={[styles.input, styles.inputWithIcon]}
              keyboardType="numbers-and-punctuation"
            />
            <Pressable
              onPress={() => setActivePicker('startTime')}
              style={styles.inputIcon}
              hitSlop={8}
            >
              <Ionicons name="time-outline" size={18} color={colors.mutedText} />
            </Pressable>
          </View>
        </View>
      </View>

      <Text style={styles.fieldLabel}>{t('form.dueDateLabel')}</Text>
      <View style={styles.inputIconWrapper}>
        <TextInput
          value={value.dueDate}
          onChangeText={(text) => setField('dueDate', text)}
          placeholder={t('form.dueDatePlaceholder')}
          placeholderTextColor={colors.mutedText}
          style={[styles.input, styles.inputWithIcon]}
        />
        <Pressable
          onPress={() => setActivePicker('dueDate')}
          style={styles.inputIcon}
          hitSlop={8}
        >
          <Ionicons name="calendar-outline" size={18} color={colors.mutedText} />
        </Pressable>
      </View>

      <Text style={styles.fieldLabel}>{t('form.priority')}</Text>
      <View style={styles.chipRow}>
        {TASK_PRIORITIES.map((priority) => (
          <Pressable
            key={priority}
            style={[styles.chip, value.priority === priority && styles.chipActive]}
            onPress={() => setField('priority', priority)}
          >
            <Text style={value.priority === priority ? styles.chipTextActive : styles.chipText}>
              {t(`priority.${priority}` as TranslationKey)}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.fieldLabel}>{t('form.status')}</Text>
      <View style={styles.chipRow}>
        {TASK_STATUSES.map((status) => (
          <Pressable
            key={status}
            style={[styles.chip, value.status === status && styles.chipActive]}
            onPress={() => setField('status', status)}
          >
            <Text style={value.status === status ? styles.chipTextActive : styles.chipText}>
              {t(`status.${status}` as TranslationKey)}
            </Text>
          </Pressable>
        ))}
      </View>

      <Pressable style={styles.primaryButton} onPress={onSubmit}>
        <Text style={styles.primaryButtonText}>{submitLabel}</Text>
      </Pressable>

      {Platform.OS === 'android' && activePicker && (
        <DateTimePicker
          value={getPickerValue(activePicker)}
          mode={activePicker === 'startTime' ? 'time' : 'date'}
          display="default"
          is24Hour
          themeVariant={theme}
          onChange={handlePickerChange(activePicker)}
        />
      )}

      {Platform.OS === 'ios' && (
        <Modal
          transparent
          animationType="slide"
          visible={activePicker !== null}
          onRequestClose={() => setActivePicker(null)}
        >
          <Pressable style={styles.pickerBackdrop} onPress={() => setActivePicker(null)}>
            <Pressable style={styles.pickerSheet} onPress={(event) => event.stopPropagation()}>
              {activePicker && (
                <DateTimePicker
                  value={getPickerValue(activePicker)}
                  mode={activePicker === 'startTime' ? 'time' : 'date'}
                  display="spinner"
                  is24Hour
                  themeVariant={theme}
                  style={styles.pickerSpinner}
                  onChange={handlePickerChange(activePicker)}
                />
              )}
              <Pressable style={styles.pickerDoneButton} onPress={() => setActivePicker(null)}>
                <Text style={styles.pickerDoneText}>{t('form.pickerDone')}</Text>
              </Pressable>
            </Pressable>
          </Pressable>
        </Modal>
      )}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    box: {
      backgroundColor: colors.card,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      padding: 16,
    },
    fieldLabel: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 6 },
    input: {
      backgroundColor: colors.inputBackground,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 12,
      marginBottom: 14,
      color: colors.text,
    },
    textArea: { minHeight: 80, textAlignVertical: 'top' },
    inputIconWrapper: { justifyContent: 'center', marginBottom: 14 },
    inputWithIcon: { paddingRight: 40, marginBottom: 0 },
    inputIcon: { position: 'absolute', right: 14 },
    row: { flexDirection: 'row', gap: 12 },
    rowField: { flex: 1 },
    chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
    chip: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 999,
      backgroundColor: colors.chipBackground,
    },
    chipActive: { backgroundColor: colors.chipActiveBackground },
    chipText: { color: colors.chipText, fontWeight: '600' },
    chipTextActive: { color: colors.chipActiveText, fontWeight: '700' },
    primaryButton: {
      backgroundColor: colors.primaryButtonBackground,
      borderRadius: 14,
      paddingVertical: 16,
      alignItems: 'center',
      marginTop: 4,
    },
    primaryButtonText: { color: colors.primaryButtonText, fontWeight: '700', fontSize: 16 },
    pickerBackdrop: {
      flex: 1,
      justifyContent: 'flex-end',
      backgroundColor: 'rgba(0, 0, 0, 0.4)',
    },
    pickerSheet: {
      backgroundColor: colors.card,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      padding: 16,
    },
    pickerSpinner: {
      width: '100%',
      height: 216,
    },
    pickerDoneButton: {
      backgroundColor: colors.primaryButtonBackground,
      borderRadius: 14,
      paddingVertical: 14,
      alignItems: 'center',
      marginTop: 8,
    },
    pickerDoneText: { color: colors.primaryButtonText, fontWeight: '700', fontSize: 16 },
  });
}
