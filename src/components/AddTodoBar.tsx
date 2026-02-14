import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

type AddTodoBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
};

export function AddTodoBar({ value, onChangeText, onSubmit }: AddTodoBarProps) {
  return (
    <View style={styles.container}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Add a task"
        placeholderTextColor="#98A2B3"
        returnKeyType="done"
        onSubmitEditing={onSubmit}
        style={styles.input}
      />
      <Pressable style={styles.button} onPress={onSubmit}>
        <Text style={styles.buttonText}>Add</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D0D5DD',
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#101828',
    fontSize: 15,
  },
  button: {
    backgroundColor: '#0B63F6',
    borderRadius: 10,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 15,
  },
});
