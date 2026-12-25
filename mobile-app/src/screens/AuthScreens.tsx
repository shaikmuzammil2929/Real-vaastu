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
import * as WebBrowser from 'expo-web-browser';
import Svg, { Path } from 'react-native-svg';
import { ArrowLeft } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../theme/theme';
import { ParchmentBackdrop } from '../components/ParchmentBackdrop';
import { apiRequest } from '../services/api';
import { useApp } from '../context/AppContext';

WebBrowser.maybeCompleteAuthSession();

function GoogleLogo() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <Path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <Path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <Path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </Svg>
  );
}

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
  const { setAuthSession } = useApp();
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

  const handleContinueWithGoogle = async () => {
    setBusy(true);
    try {
      const redirectUri = 'realvaastu://auth';
      const authUrl = `https://real-vaastu.vercel.app/google-mobile?redirect=${encodeURIComponent(redirectUri)}`;
      const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUri);

      if (result.type === 'success' && result.url) {
        const match = result.url.match(/[?&]access_token=([^&]+)/);
        const accessToken = match ? decodeURIComponent(match[1]) : '';
        if (!accessToken) {
          throw new Error('Google sign-in did not return an access token.');
        }
        const res = await apiRequest<{ token: string; user: any }>('/api/auth/learner/google', {
          method: 'POST',
          body: { accessToken },
        });
        await setAuthSession(res.token, res.user);
        navigation.reset({
          index: 0,
          routes: [{ name: 'MainTabs' }],
        });
      }
    } catch (err: any) {
      Alert.alert('Google Sign-In', err?.message || 'Unable to sign in with Google.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ParchmentBackdrop />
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

        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>OR</Text>
          <View style={styles.dividerLine} />
        </View>

        <Pressable onPress={handleContinueWithGoogle} disabled={busy} style={styles.googleBtn}>
          <GoogleLogo />
          <Text style={styles.googleBtnText}>Continue with Google</Text>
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
  const { setAuthSession } = useApp();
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
      <ParchmentBackdrop />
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
  const [step, setStep] = useState<'email' | 'reset'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSend = async () => {
    if (!email.trim()) return;
    setBusy(true);
    try {
      await apiRequest('/api/auth/learner/forgot-password', {
        method: 'POST',
        body: { email: email.trim() },
      });
      Alert.alert(
        'Reset Email Sent',
        `A password reset link & 6-digit code were sent to ${email.trim()}.`
      );
      setStep('reset');
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Unable to send reset link.');
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async () => {
    if (!otp.trim() || newPassword.length < 6) {
      Alert.alert('Validation', 'Enter the 6-digit reset OTP and a new password (min 6 chars).');
      return;
    }
    setBusy(true);
    try {
      await apiRequest('/api/auth/learner/reset-password', {
        method: 'POST',
        body: { email: email.trim(), otp: otp.trim(), newPassword },
      });
      Alert.alert('Password Updated', 'You can now log in with your new password.');
      navigation.navigate('Login');
    } catch (err: any) {
      Alert.alert('Reset Error', err?.message || 'Invalid or expired reset code.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ParchmentBackdrop />
      <ScrollView contentContainerStyle={styles.container}>
        <AuthHeader
          title={step === 'email' ? 'Forgot Password?' : 'Set New Password'}
          subtitle={
            step === 'email'
              ? "Enter your email address and we'll send you a reset link & OTP."
              : `Enter the 6-digit code sent to ${email} and your new password.`
          }
        />
        {step === 'email' ? (
          <>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Email Address"
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
            />
            <Pressable onPress={handleSend} disabled={busy} style={styles.primaryBtn}>
              <Text style={styles.primaryBtnText}>{busy ? 'Sending...' : 'Send Reset Link'}</Text>
            </Pressable>
          </>
        ) : (
          <>
            <TextInput
              value={otp}
              onChangeText={setOtp}
              placeholder="6-digit Reset OTP"
              keyboardType="number-pad"
              maxLength={6}
              style={styles.input}
            />
            <TextInput
              value={newPassword}
              onChangeText={setNewPassword}
              placeholder="New Password (min 6 chars)"
              secureTextEntry
              style={styles.input}
            />
            <Pressable onPress={handleReset} disabled={busy} style={styles.primaryBtn}>
              <Text style={styles.primaryBtnText}>{busy ? 'Updating...' : 'Reset Password'}</Text>
            </Pressable>
          </>
        )}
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
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 6 },
  dividerLine: { flex: 1, height: 1, backgroundColor: COLORS.borderInput },
  dividerText: { fontSize: 11.5, fontWeight: '700', color: COLORS.textMuted },
  googleBtn: {
    backgroundColor: COLORS.bgWhite,
    borderWidth: 1,
    borderColor: COLORS.borderInput,
    borderRadius: 999,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  googleBtnText: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary },
});
