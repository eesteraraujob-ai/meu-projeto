import { FirebaseError } from 'firebase/app';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import {
  registerWithEmail,
  requestPasswordReset,
  signInWithEmail,
} from '../lib/auth';
import type { TranslationKey } from '../lib/i18n';
import { ThemeColors } from '../lib/theme';

type AuthMode = 'signIn' | 'register' | 'reset';

export default function SignInScreen() {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const styles = createStyles(colors);
  const [mode, setMode] = useState<AuthMode>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim() || (mode !== 'reset' && !password)) {
      Alert.alert(t('auth.errorTitle'), t('auth.requiredFields'));
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'register') {
        await registerWithEmail(email, password);
      } else if (mode === 'reset') {
        await requestPasswordReset(email);
        Alert.alert(t('auth.successTitle'), t('auth.resetSent'));
        setMode('signIn');
      } else {
        await signInWithEmail(email, password);
      }
    } catch (error) {
      Alert.alert(t('auth.errorTitle'), getAuthErrorMessage(error, t));
    } finally {
      setSubmitting(false);
    }
  };

  const title =
    mode === 'register'
      ? t('auth.registerTitle')
      : mode === 'reset'
        ? t('auth.resetTitle')
        : t('auth.signInTitle');

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.description}>{t('auth.description')}</Text>

          <Text style={styles.label}>{t('auth.email')}</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder={t('auth.emailPlaceholder')}
            placeholderTextColor={colors.mutedText}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            editable={!submitting}
          />

          {mode !== 'reset' && (
            <>
              <Text style={styles.label}>{t('auth.password')}</Text>
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder={t('auth.passwordPlaceholder')}
                placeholderTextColor={colors.mutedText}
                secureTextEntry
                autoCapitalize="none"
                autoComplete={mode === 'register' ? 'new-password' : 'password'}
                textContentType={mode === 'register' ? 'newPassword' : 'password'}
                editable={!submitting}
              />
            </>
          )}

          <Pressable
            style={[styles.primaryButton, submitting && styles.disabledButton]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color={colors.primaryButtonText} />
            ) : (
              <Text style={styles.primaryButtonText}>
                {mode === 'register'
                  ? t('auth.register')
                  : mode === 'reset'
                    ? t('auth.sendReset')
                    : t('auth.signIn')}
              </Text>
            )}
          </Pressable>

          {mode === 'signIn' && (
            <Pressable onPress={() => setMode('reset')} disabled={submitting}>
              <Text style={styles.link}>{t('auth.forgotPassword')}</Text>
            </Pressable>
          )}

          {mode !== 'reset' && (
            <View style={styles.modeRow}>
              <Text style={styles.modeText}>
                {mode === 'register' ? t('auth.haveAccount') : t('auth.needAccount')}
              </Text>
              <Pressable
                onPress={() => setMode(mode === 'register' ? 'signIn' : 'register')}
                disabled={submitting}
              >
                <Text style={styles.link}>
                  {mode === 'register' ? t('auth.signIn') : t('auth.register')}
                </Text>
              </Pressable>
            </View>
          )}

          {mode === 'reset' && (
            <Pressable onPress={() => setMode('signIn')} disabled={submitting}>
              <Text style={styles.link}>{t('auth.backToSignIn')}</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function getAuthErrorMessage(
  error: unknown,
  translate: (key: TranslationKey) => string
): string {
  if (!(error instanceof FirebaseError)) return translate('auth.unexpectedError');

  const errorKeys: Record<string, TranslationKey> = {
    'auth/email-already-in-use': 'auth.emailInUse',
    'auth/invalid-credential': 'auth.invalidCredentials',
    'auth/invalid-email': 'auth.invalidEmail',
    'auth/network-request-failed': 'auth.networkError',
    'auth/too-many-requests': 'auth.tooManyRequests',
    'auth/user-disabled': 'auth.userDisabled',
    'auth/user-not-found': 'auth.invalidCredentials',
    'auth/weak-password': 'auth.weakPassword',
    'auth/wrong-password': 'auth.invalidCredentials',
  };
  const key = errorKeys[error.code];
  return key ? translate(key) : `${translate('auth.unexpectedError')} (${error.code})`;
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    content: { flexGrow: 1, justifyContent: 'center', padding: 24 },
    card: {
      backgroundColor: colors.card,
      borderColor: colors.cardBorder,
      borderWidth: 1,
      borderRadius: 20,
      padding: 24,
      gap: 12,
    },
    title: { color: colors.text, fontSize: 26, fontWeight: '700' },
    description: { color: colors.mutedText, marginBottom: 8 },
    label: { color: colors.text, fontWeight: '600' },
    input: {
      backgroundColor: colors.inputBackground,
      borderRadius: 10,
      color: colors.text,
      padding: 14,
      fontSize: 16,
    },
    primaryButton: {
      minHeight: 48,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primaryButtonBackground,
      borderRadius: 12,
      marginTop: 8,
    },
    disabledButton: { opacity: 0.65 },
    primaryButtonText: { color: colors.primaryButtonText, fontWeight: '700', fontSize: 16 },
    link: { color: colors.text, fontWeight: '700', textAlign: 'center', padding: 8 },
    modeRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' },
    modeText: { color: colors.mutedText },
  });
}
