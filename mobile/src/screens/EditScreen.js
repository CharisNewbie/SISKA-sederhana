import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, ActivityIndicator,
  KeyboardAvoidingView, Platform, Animated, StyleSheet,
} from 'react-native';
import { useToast } from '../components/Toast';
import InputField from '../components/InputField';
import { updateMahasiswa } from '../services/api';
import { validateMahasiswa } from '../utils/validators';
import { useTheme } from '../context/ThemeContext';

const EditScreen = ({ route, navigation }) => {
  const { colors: c, borderRadius: br, typography: typo, shadows: sh } = useTheme();
  const { showToast } = useToast();
  const { mahasiswa } = route.params;

  const [form, setForm] = useState({
    id: mahasiswa.id, nim: mahasiswa.nim, nama: mahasiswa.nama,
    program_studi: mahasiswa.program_studi,
    semester: mahasiswa.semester.toString(), ipk: parseFloat(mahasiswa.ipk).toString(),
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const formAnim = useRef(new Animated.Value(0)).current;
  const successScale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(formAnim, { toValue: 1, damping: 16, stiffness: 140, useNativeDriver: false }).start();
  }, []);

  useEffect(() => {
    if (success) {
      Animated.sequence([
        Animated.spring(successScale, { toValue: 1, damping: 10, stiffness: 180, useNativeDriver: false }),
        Animated.delay(1400),
      ]).start(() => navigation.goBack());
    }
  }, [success]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => { const n = { ...prev }; delete n[field]; return n; });
    }
  };

  const handleSubmit = async () => {
    const validationErrors = validateMahasiswa(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      showToast('Periksa kembali data yang dimasukkan', 'error');
      return;
    }
    setLoading(true);
    try {
      const data = {
        id: form.id, nim: form.nim.trim(), nama: form.nama.trim(),
        program_studi: form.program_studi.trim(),
        semester: parseInt(form.semester, 10), ipk: parseFloat(form.ipk),
      };
      const result = await updateMahasiswa(data);
      if (result.status === 'success') {
        setSuccess(true);
        showToast('Data mahasiswa berhasil diperbarui', 'success');
      }
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const s = useMemo(() => makeStyles(c, br, typo, sh), [c, br, typo, sh]);

  if (success) {
    return (
      <View style={[s.successContainer, { backgroundColor: c.background }]}>
        <Animated.View style={[s.successCircle, { backgroundColor: c.status.success, ...sh.lg, transform: [{ scale: successScale }] }]}>
          <Text style={s.successCheck}>✓</Text>
        </Animated.View>
        <Animated.Text style={[s.successTitle, { opacity: successScale, color: c.text.primary }]}>Data Berhasil Diperbarui</Animated.Text>
        <Animated.Text style={[s.successSubtitle, { opacity: successScale, color: c.text.muted }]}>Mengalihkan kembali...</Animated.Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={[s.container, { backgroundColor: c.background }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}>
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Animated.View style={{ opacity: formAnim, transform: [{ translateY: formAnim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }] }}>
          <View style={s.headerSection}>
            <View style={[s.headerIconCircle, { backgroundColor: `${c.primary}12`, borderColor: `${c.primary}20` }]}>
              <Text style={[s.headerIcon, { color: c.primary }]}>✎</Text>
            </View>
            <Text style={[s.headerTitle, { color: c.text.primary }]}>Edit Mahasiswa</Text>
            <Text style={[s.headerSubtitle, { color: c.text.secondary }]}>Perbarui informasi akademik</Text>
          </View>
          <View style={[s.formCard, { backgroundColor: c.surface, borderRadius: br.xl, borderColor: c.cardBorder, ...sh.md }]}>
            <View style={[s.formHeader, { borderBottomColor: c.divider }]}>
              <Text style={[s.formHeaderTitle, { color: c.text.primary }]}>Data Mahasiswa</Text>
              <Text style={[s.formHeaderSubtitle, { color: c.text.muted }]}>Informasi akademik</Text>
            </View>
            <View style={[s.currentDataBanner, { backgroundColor: c.status.infoBg }]}>
              <View style={[s.currentDataDot, { backgroundColor: c.status.info }]} />
              <View style={{ flex: 1 }}>
                <Text style={[s.currentDataLabel, { color: c.text.muted }]}>Sedang mengedit</Text>
                <Text style={[s.currentDataValue, { color: c.primary }]}>{mahasiswa.nama} ({mahasiswa.nim})</Text>
              </View>
            </View>
            <InputField label="NIM" value={form.nim} onChange={(v) => handleChange('nim', v)} error={errors.nim} placeholder="Contoh: A12345" icon="🆔" autoCapitalize="characters" maxLength={20} />
            <InputField label="Nama Mahasiswa" value={form.nama} onChange={(v) => handleChange('nama', v)} error={errors.nama} placeholder="Nama lengkap" icon="👤" autoCapitalize="words" maxLength={100} />
            <InputField label="Program Studi" value={form.program_studi} onChange={(v) => handleChange('program_studi', v)} error={errors.program_studi} placeholder="Contoh: Teknik Informatika" icon="📚" autoCapitalize="words" maxLength={100} />
            <View style={s.row}>
              <View style={{ flex: 1, marginRight: 6 }}>
                <InputField label="Semester" value={form.semester} onChange={(v) => handleChange('semester', v)} error={errors.semester} placeholder="1-14" icon="📖" keyboardType="number-pad" maxLength={2} />
              </View>
              <View style={{ flex: 1, marginLeft: 6 }}>
                <InputField label="IPK" value={form.ipk} onChange={(v) => handleChange('ipk', v)} error={errors.ipk} placeholder="0.00-4.00" icon="⭐" keyboardType="decimal-pad" maxLength={4} />
              </View>
            </View>
            <TouchableOpacity style={[s.submitBtn, { backgroundColor: c.primary, borderRadius: br.md, ...sh.lg }, loading && s.submitBtnDisabled]} onPress={handleSubmit} disabled={loading} activeOpacity={0.85}>
              {loading ? (
                <View style={s.loadingRow}><ActivityIndicator color="#fff" size="small" /><Text style={s.submitBtnText}>Menyimpan...</Text></View>
              ) : (
                <View style={s.submitContent}><Text style={s.submitBtnText}>Simpan Perubahan</Text><View style={s.submitArrowCircle}><Text style={s.submitArrow}>→</Text></View></View>
              )}
            </TouchableOpacity>
          </View>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const makeStyles = (c, br, typo, sh) => StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  headerSection: { alignItems: 'center', marginBottom: 24 },
  headerIconCircle: { width: 64, height: 64, borderRadius: 32, justifyContent: 'center', alignItems: 'center', marginBottom: 14, borderWidth: 2 },
  headerIcon: { fontSize: 28, fontWeight: '300' },
  headerTitle: { ...typo.h3, textAlign: 'center' },
  headerSubtitle: { ...typo.body, textAlign: 'center', marginTop: 4 },
  formCard: { padding: 20, borderWidth: 1 },
  formHeader: { marginBottom: 18, paddingBottom: 16, borderBottomWidth: 1 },
  formHeaderTitle: { ...typo.h4 },
  formHeaderSubtitle: { ...typo.caption, marginTop: 2 },
  currentDataBanner: { flexDirection: 'row', alignItems: 'center', borderRadius: br.sm, padding: 12, marginBottom: 20, gap: 10 },
  currentDataDot: { width: 8, height: 8, borderRadius: 4 },
  currentDataLabel: { fontSize: 11, fontWeight: '600', letterSpacing: 0.3, textTransform: 'uppercase' },
  currentDataValue: { fontSize: 14, fontWeight: '600', marginTop: 1 },
  row: { flexDirection: 'row' },
  submitBtn: { height: 52, justifyContent: 'center', alignItems: 'center', marginTop: 8 },
  submitBtnDisabled: { opacity: 0.65 },
  submitContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  submitBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  submitArrowCircle: { width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginLeft: 10 },
  submitArrow: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  successContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  successCircle: { width: 88, height: 88, borderRadius: 44, justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  successCheck: { fontSize: 40, color: '#fff', fontWeight: '700' },
  successTitle: { ...typo.h3, marginBottom: 6 },
  successSubtitle: { ...typo.body },
});

export default EditScreen;
