import React, { useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { AddTodoBar } from '../components/AddTodoBar';
import { TodoItem } from '../components/TodoItem';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  addTodo,
  deleteTodo,
  editTodo,
  selectTodos,
  toggleTodo,
} from '../store/todosSlice';

export function TodoScreen() {
  const [newTodoTitle, setNewTodoTitle] = useState('');
  const todos = useAppSelector(selectTodos);
  const dispatch = useAppDispatch();

  const handleAddTodo = () => {
    const trimmedTitle = newTodoTitle.trim();
    if (!trimmedTitle) {
      return;
    }

    dispatch(addTodo(trimmedTitle));
    setNewTodoTitle('');
  };

  const handleToggleTodo = (id: string) => {
    dispatch(toggleTodo(id));
  };

  const handleDeleteTodo = (id: string) => {
    dispatch(deleteTodo(id));
  };

  const handleSaveEditTodo = (id: string, title: string) => {
    if (!title.trim()) {
      return;
    }

    dispatch(editTodo({ id, title }));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Todo App</Text>

      <AddTodoBar
        value={newTodoTitle}
        onChangeText={setNewTodoTitle}
        onSubmit={handleAddTodo}
      />

      <FlatList
        data={todos}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <TodoItem
            todo={item}
            onToggle={handleToggleTodo}
            onDelete={handleDeleteTodo}
            onSaveEdit={handleSaveEditTodo}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>No todos yet</Text>
            <Text style={styles.emptyText}>Add task to get started...</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 12,
  },
  heading: {
    fontSize: 30,
    fontWeight: '700',
    color: '#101828',
  },
  listContent: {
    gap: 10,
    marginTop: 16,
    paddingBottom: 24,
    flexGrow: 1,
  },
  emptyContainer: {
    marginTop: 72,
    alignItems: 'center',
  },
  emptyTitle: {
    color: '#344054',
    fontSize: 18,
    fontWeight: '600',
  },
  emptyText: {
    marginTop: 4,
    color: '#667085',
    fontSize: 14,
  },
});
