import React, { memo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { Todo } from '../store/todosSlice';

type TodoItemProps = {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onSaveEdit: (id: string, title: string) => void;
};

function TodoItemComponent({
  todo,
  onToggle,
  onDelete,
  onSaveEdit,
}: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(todo.title);

  const handleSave = () => {
    const trimmedTitle = draftTitle.trim();
    if (!trimmedTitle) {
      return;
    }

    onSaveEdit(todo.id, trimmedTitle);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setDraftTitle(todo.title);
    setIsEditing(false);
  };

  return (
    <View style={styles.card}>
      <Pressable style={styles.toggle} onPress={() => onToggle(todo.id)}>
        <Text style={styles.toggleMark}>{todo.completed ? '✓' : ''}</Text>
      </Pressable>

      <View style={styles.content}>
        {isEditing ? (
          <TextInput
            value={draftTitle}
            onChangeText={setDraftTitle}
            style={styles.editInput}
            autoFocus={true}
            onSubmitEditing={handleSave}
            returnKeyType="done"
          />
        ) : (
          <Text style={[styles.title, todo.completed && styles.completedTitle]}>
            {todo.title}
          </Text>
        )}
      </View>

      <View style={styles.actions}>
        {isEditing ? (
          <>
            <Pressable style={styles.textButton} onPress={handleSave}>
              <Text style={styles.saveText}>Save</Text>
            </Pressable>
            <Pressable style={styles.textButton} onPress={handleCancel}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Pressable
              style={styles.textButton}
              onPress={() => {
                setDraftTitle(todo.title);
                setIsEditing(true);
              }}
            >
              <Text style={styles.editText}>Edit</Text>
            </Pressable>
            <Pressable
              style={styles.textButton}
              onPress={() => onDelete(todo.id)}
            >
              <Text style={styles.deleteText}>Delete</Text>
            </Pressable>
          </>
        )}
      </View>
    </View>
  );
}

export const TodoItem = memo(TodoItemComponent);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#E4E7EC',
  },
  toggle: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#98A2B3',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  toggleMark: {
    color: '#0B63F6',
    fontWeight: '700',
    lineHeight: 18,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    color: '#101828',
  },
  completedTitle: {
    color: '#667085',
    textDecorationLine: 'line-through',
  },
  editInput: {
    borderWidth: 1,
    borderColor: '#D0D5DD',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    color: '#101828',
    fontSize: 15,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  textButton: {
    paddingVertical: 2,
  },
  editText: {
    color: '#0B63F6',
    fontWeight: '600',
  },
  deleteText: {
    color: '#D92D20',
    fontWeight: '600',
  },
  saveText: {
    color: '#067647',
    fontWeight: '600',
  },
  cancelText: {
    color: '#667085',
    fontWeight: '600',
  },
});
