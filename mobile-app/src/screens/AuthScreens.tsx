import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  Image,
  ScrollView,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../theme/theme';
import { apiRequest } from '../services/api';
import { useApp } from '../context/AppContext';

function AuthHeader({ title, subtitle }: { title: string; subtitle: string }) {
  const navigation = useNavigation<any>();
  return (
    <View style={{ gap: 10, marginBottom: 18 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable onPress={() => navigation.goBack()} style={{ padding: 6 }}>
          <ArrowLeft size={22} color={COLORS.textPrimary} />
        </Pressable>
        <View style={{ alignItems: 'center' }}>
          <Image source={require('../../assets/logo_emblem.png')} style={{ width: 52, height: 34 }} resizeMode="contain" />
          <Text style={{ fontSize: 18, fontWeight: '800' }}>
            <Text style={{ color: '#0F3F8C' }}>Real</Text>
            <Text style={{ color: '#116930' }}>Vaastu</Text>
          </Text>
        </View>
        <Image source={require('../../assets/temple_gopuram.png')} style={{ width: 56, height: 56 }} resizeMode="contain" />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.sub}>{subtitle}</Text>
    </View>
  );
}

export function LoginScreen() {
  const navigation = useNavigation<any>();
  const { setAuthSession, refreshAll } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Required', 'Please enter email and password.');
      return;
    }
    setBusy(true);
    try {
      const res = await apiRequest<{ token: string; user: any }>('/api/auth/learner/login', {
        method: 'POST',
        body: { email: email.trim(), password },
      });
      await setAuthSession(res.token, res.user);
      navigation.reset({
        index: 0,
        routes: [{ name: 'MainTabs' }],
      });
    } catch (err: any) {
      Alert.alert('Login Failed', err?.message || 'Invalid credentials.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <AuthHeader
          title="Login to RealVaastu"
          subtitle="Access your classes, books and personal learning."
        />
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="Email Address"
          keyboardType="email-address"
          autoCapitalize="none"
          style={styles.input}
        />
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="Password"
          secureTextEntry
          style={styles.input}
        />
        <Pressable onPress={() => navigation.navigate('ForgotPassword')} style={{ alignSelf: 'flex-end' }}>
          <Text style={styles.link}>Forgot Password?</Text>
        </Pressable>
        <Pressable onPress={handleLogin} disabled={busy} style={styles.primaryBtn}>
          <Text style={styles.primaryBtnText}>{busy ? 'Logging in...' : 'Login'}</Text>
        </Pressable>
        <Pressable onPress={() => navigation.navigate('Register')} style={{ alignItems: 'center', marginTop: 12 }}>
          <Text style={styles.sub}>
            Don&apos;t have an account? <Text style={styles.link}>Create Account</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

export function RegisterScreen() {
  const navigation = useNavigation<any>();
  const { setAuthSession, refreshAll } = useApp();
  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [busy, setBusy] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || password.length < 6) {
      Alert.alert('Validation', 'Enter name, valid email, and password (min 6 chars).');
      return;
    }
    setBusy(true);
    try {
      await apiRequest('/api/auth/learner/register', {
        method: 'POST',
        body: { name: name.trim(), email: email.trim(), password },
      });
      Alert.alert('OTP Sent', `A 6-digit verification OTP has been sent to ${email.trim()}.`);
      setStep('otp');
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Registration failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerify = async () => {
    setBusy(true);
    try {
      const res = await apiRequest<{ token: string; user: any }>('/api/auth/learner/verify-otp', {
        method: 'POST',
        body: { email: email.trim(), otp: otp.trim() },
      });
      await setAuthSession(res.token, res.user);
      navigation.reset({
        index: 0,
        routes: [{ name: 'MainTabs' }],
      });
    } catch (err: any) {
      Alert.alert('OTP Error', err?.message || 'Invalid OTP.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <AuthHeader
          title={step === 'otp' ? 'Verify Your Email' : 'Create Your Account'}
          subtitle={
            step === 'otp'
              ? `Enter the 6-digit OTP sent to ${email}`
              : 'Join RealVaastu and start your learning journey today.'
          }
        />
        {step === 'form' ? (
          <>
            <TextInput value={name} onChangeText={setName} placeholder="Full Name" style={styles.input} />
            <TextInput value={email} onChangeText={setEmail} placeholder="Email Address" keyboardType="email-address" autoCapitalize="none" style={styles.input} />
            <TextInput value={password} onChangeText={setPassword} placeholder="Password (min 6 chars)" secureTextEntry style={styles.input} />
            <Pressable onPress={handleRegister} disabled={busy} style={styles.primaryBtn}>
              <Text style={styles.primaryBtnText}>{busy ? 'Sending OTP...' : 'Create Account'}</Text>
            </Pressable>
          </>
        ) : (
          <>
            <TextInput value={otp} onChangeText={setOtp} placeholder="6-digit OTP" keyboardType="number-pad" maxLength={6} style={styles.input} />
            <Pressable onPress={handleVerify} disabled={busy} style={styles.primaryBtn}>
              <Text style={styles.primaryBtnText}>{busy ? 'Verifying...' : 'Verify OTP & Continue'}</Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

export function ForgotPasswordScreen() {
  const navigation = useNavigation<any>();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSend = async () => {
    if (!email.trim()) return;
    setBusy(true);
    try {
      await apiRequest('/api/auth/learner/forgot-password', {
        method: 'POST',
        body: { email: email.trim() },
      });
      Alert.alert('Email Sent', `Password reset link sent to ${email.trim()}.`);
      navigation.goBack();
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Unable to send reset link.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <AuthHeader
          title="Forgot Password?"
          subtitle="Enter your email address and we'll send you a link to reset your password."
        />
        <TextInput value={email} onChangeText={setEmail} placeholder="Email Address" keyboardType="email-address" autoCapitalize="none" style={styles.input} />
        <Pressable onPress={handleSend} disabled={busy} style={styles.primaryBtn}>
          <Text style={styles.primaryBtnText}>{busy ? 'Sending...' : 'Send Reset Link'}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bgParchment },
  container: { padding: 20, gap: 12 },
  title: { fontSize: 24, fontWeight: '900', color: COLORS.textPrimary },
  sub: { fontSize: 13, color: COLORS.textSecondary },
  input: {
    backgroundColor: COLORS.bgWhite,
    borderWidth: 1,
    borderColor: COLORS.borderInput,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  link: { fontSize: 12.5, fontWeight: '800', color: COLORS.forestGreen },
  primaryBtn: {
    backgroundColor: COLORS.forestDark,
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
});
