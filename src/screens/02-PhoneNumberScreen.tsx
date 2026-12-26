import React, { useState } from 'react';
import { FlatList, KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LineInput, PrimaryButton } from '../components/form';
import { Icon } from '../components/Icon';
import { ModalArea } from '../components/SystemBars';
import { countries, defaultCountry } from '../data/countries';
import { useApp } from '../state/AppContext';
import type { ScreenProps } from '../navigation/types';

const MIN_DIGITS = 7;

export function PhoneNumberScreen({ navigation }: ScreenProps<'PhoneNumber'>) {
  const { theme, dispatch } = useApp();
  const insets = useSafeAreaInsets();
  const [country, setCountry] = useState(defaultCountry);
  const [number, setNumber] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [query, setQuery] = useState('');
  const valid = number.replace(/\D/g, '').length >= MIN_DIGITS;

  const matches = countries.filter((c) => `${c.name} ${c.code}`.toLowerCase().includes(query.trim().toLowerCase()));
  const closePicker = () => { setPickerOpen(false); setQuery(''); };

  const submit = () => {
    if (!valid) return;
    const phone = `${country.code} ${number.trim()}`;
    dispatch({ type: 'setPhone', phone });
    navigation.navigate('VerificationCode', { phone });
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 6, paddingBottom: insets.bottom + 24 }]}
      >
        <Pressable onPress={() => navigation.goBack()} style={styles.back} accessibilityRole="button" accessibilityLabel="Go back">
          <Icon name="arrow-left" size={24} color={theme.icon} />
        </Pressable>
        <Text style={[styles.title, { color: theme.text }]}>Your phone number</Text>
        <Text style={[styles.help, { color: theme.muted }]}>Please confirm your country code and enter your phone number.</Text>

        <Text style={[styles.label, { color: theme.accent }]}>Country</Text>
        <Pressable
          onPress={() => setPickerOpen(true)} accessibilityRole="button" accessibilityLabel={`Country: ${country.name}`}
          style={[styles.box, { borderColor: theme.dark ? '#3A3A3A' : '#D5DADE' }]}
        >
          <Text style={styles.flag}>{country.flag}</Text>
          <Text style={[styles.boxText, { color: theme.text }]}>{country.name}</Text>
          <Icon name="chevron-right" size={24} color={theme.icon} />
        </Pressable>

        <Text style={[styles.label, { color: theme.accent }]}>Phone number</Text>
        <View style={[styles.box, { borderColor: theme.accent, borderWidth: 2 }]}>
          <Text testID="dial-code" style={[styles.code, { color: theme.text }]}>{country.code}</Text>
          <View style={[styles.codeLine, { backgroundColor: theme.muted }]} />
          <TextInput
            value={number} onChangeText={setNumber} keyboardType="phone-pad" maxLength={18} placeholder={country.sample}
            placeholderTextColor={theme.muted} accessibilityLabel="Phone number" cursorColor={theme.accent}
            onSubmitEditing={submit} style={[styles.input, { color: theme.text }]}
          />
        </View>
        <Pressable onPress={() => setNumber(country.sample)} accessibilityRole="button" style={styles.sample}>
          <Text style={[styles.sampleText, { color: theme.accent }]}>Use a sample number</Text>
        </Pressable>

        <View style={styles.spacer} />
        <PrimaryButton label="Continue" onPress={submit} disabled={!valid} />
      </ScrollView>

      <Modal visible={pickerOpen} animationType="slide" onRequestClose={closePicker} statusBarTranslucent navigationBarTranslucent>
        <ModalArea>
          {(insets) => (
            <View style={{ flex: 1, backgroundColor: theme.background, paddingTop: insets.top + 6 }}>
              <View style={styles.pickerBar}>
                <Pressable onPress={closePicker} style={styles.pickerClose} accessibilityRole="button" accessibilityLabel="Close country list">
                  <Icon name="close" size={24} color={theme.icon} />
                </Pressable>
                <LineInput label="Search country" value={query} onChangeText={setQuery} style={styles.pickerInput} />
              </View>
              <FlatList
                data={matches} keyExtractor={(c) => c.name} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: insets.bottom }}
                ListEmptyComponent={<Text style={[styles.none, { color: theme.muted }]}>No country found</Text>}
                renderItem={({ item }) => (
                  <Pressable
                    style={styles.country} android_ripple={{ color: theme.pressed }} accessibilityRole="button" accessibilityLabel={item.name}
                    onPress={() => { if (item.name !== country.name) setNumber(''); setCountry(item); closePicker(); }}
                  >
                    <Text style={styles.flag}>{item.flag}</Text>
                    <Text style={[styles.boxText, { color: theme.text }]}>{item.name}</Text>
                    <Text style={[styles.countryCode, { color: theme.accent }]}>{item.code}</Text>
                  </Pressable>
                )}
              />
            </View>
          )}
        </ModalArea>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingHorizontal: 24 },
  back: { width: 46, height: 46, justifyContent: 'center' },
  title: { fontSize: 23, fontWeight: '600', textAlign: 'center', marginTop: 34 },
  help: { fontSize: 15.5, lineHeight: 22, textAlign: 'center', marginTop: 10, marginBottom: 22, paddingHorizontal: 20 },
  label: { fontSize: 13.5, fontWeight: '600', marginTop: 14, marginBottom: 6 },
  box: { height: 56, borderWidth: 1, borderRadius: 8, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14 },
  boxText: { flex: 1, fontSize: 17 },
  flag: { fontSize: 23, width: 38 },
  code: { fontSize: 17.5, minWidth: 44 },
  codeLine: { width: 1, height: 26, marginHorizontal: 12, opacity: 0.5 },
  input: { flex: 1, height: '100%', fontSize: 17.5, padding: 0, outlineWidth: 0, outlineStyle: 'solid' },
  sample: { alignSelf: 'flex-start', paddingVertical: 12 },
  sampleText: { fontSize: 15 },
  spacer: { flex: 1, minHeight: 24 },
  pickerBar: { flexDirection: 'row', alignItems: 'center', paddingRight: 20, marginBottom: 8 },
  pickerClose: { width: 56, height: 50, alignItems: 'center', justifyContent: 'center' },
  pickerInput: { flex: 1 },
  country: { height: 52, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20 },
  countryCode: { fontSize: 16.5 },
  none: { textAlign: 'center', marginTop: 40, fontSize: 16 },
});
