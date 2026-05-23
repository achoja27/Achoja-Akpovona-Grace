import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Switch,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from 'react-native';
import { authService } from '../lib/authService';

const InvestmentSettingsScreen: React.FC = () => {
  const [settings, setSettings] = useState({
    ai_prompt: '',
    encouragement_level: 'moderate',
    include_benefits: true,
    include_success_stories: true,
    include_testimonials: false,
    custom_investment_text: '',
    auto_reply_enabled: false,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setIsLoading(true);
      const result = await authService.getInvestmentSettings();
      if (result.success && result.data) {
        setSettings((prev) => ({ ...prev, ...result.data }));
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    setIsSaving(true);
    try {
      const result = await authService.updateInvestmentSettings(settings);
      if (result.success) {
        Alert.alert('Success', 'Settings saved successfully!');
      } else {
        Alert.alert('Error', 'Failed to save settings');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Investment Settings</Text>
          <Text style={styles.subtitle}>
            Configure how your AI responds
          </Text>
        </View>

        {/* Custom AI Prompt */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🤖 Custom AI Prompt</Text>
          <TextInput
            style={styles.textArea}
            placeholder="Define your unique rules for the AI..."
            placeholderTextColor="#9ca3af"
            value={settings.ai_prompt}
            onChangeText={(text) =>
              setSettings({ ...settings, ai_prompt: text })
            }
            multiline
            numberOfLines={4}
          />
        </View>

        {/* Encouragement Level */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📈 Encouragement Level</Text>
          {['subtle', 'moderate', 'aggressive'].map((level) => (
            <TouchableOpacity
              key={level}
              style={styles.radioButton}
              onPress={() =>
                setSettings({ ...settings, encouragement_level: level })
              }
            >
              <View
                style={[
                  styles.radioCircle,
                  settings.encouragement_level === level &&
                    styles.radioCircleSelected,
                ]}
              />
              <Text style={styles.radioLabel}>
                {level.charAt(0).toUpperCase() + level.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Content Toggles */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📚 Content Options</Text>
          {[
            { key: 'include_benefits', label: 'Include Benefits' },
            {
              key: 'include_success_stories',
              label: 'Include Success Stories',
            },
            { key: 'include_testimonials', label: 'Include Testimonials' },
            { key: 'auto_reply_enabled', label: 'Auto-Reply Enabled' },
          ].map((option) => (
            <View key={option.key} style={styles.toggleRow}>
              <Text style={styles.toggleLabel}>{option.label}</Text>
              <Switch
                value={settings[option.key as keyof typeof settings] as boolean}
                onValueChange={(value) =>
                  setSettings({
                    ...settings,
                    [option.key]: value,
                  })
                }
              />
            </View>
          ))}
        </View>

        {/* Custom Investment Text */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>✨ Custom Investment Text</Text>
          <TextInput
            style={styles.textArea}
            placeholder="Add personalized investment-related text..."
            placeholderTextColor="#9ca3af"
            value={settings.custom_investment_text}
            onChangeText={(text) =>
              setSettings({ ...settings, custom_investment_text: text })
            }
            multiline
            numberOfLines={4}
          />
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[
            styles.saveButton,
            isSaving && styles.saveButtonDisabled,
          ]}
          onPress={handleSaveSettings}
          disabled={isSaving}
        >
          <Text style={styles.saveButtonText}>
            {isSaving ? 'Saving...' : '💾 Save Settings'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  content: {
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#94a3b8',
  },
  section: {
    backgroundColor: '#1e293b',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 12,
  },
  textArea: {
    backgroundColor: '#0f172a',
    color: '#fff',
    borderRadius: 6,
    padding: 12,
    minHeight: 100,
    borderWidth: 1,
    borderColor: '#334155',
    textAlignVertical: 'top',
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#64748b',
    marginRight: 12,
  },
  radioCircleSelected: {
    borderColor: '#3b82f6',
    backgroundColor: '#3b82f6',
  },
  radioLabel: {
    color: '#e2e8f0',
    fontSize: 14,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  toggleLabel: {
    color: '#e2e8f0',
    fontSize: 14,
  },
  saveButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 24,
  },
  saveButtonDisabled: {
    backgroundColor: '#64748b',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default InvestmentSettingsScreen;
