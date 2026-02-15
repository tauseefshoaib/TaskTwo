import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { AddTodoBar } from '../components/AddTodoBar';
import { TodoItem } from '../components/TodoItem';
import { TodoProgress } from '../components/TodoProgress';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  addTodo,
  deleteTodo,
  editTodo,
  hydrateTodos,
  markTodosHydrated,
  selectCompletedTodosCount,
  selectCompletionRatio,
  selectTotalTodosCount,
  selectTodos,
  selectTodosHydrated,
  toggleTodo,
} from '../store/todosSlice';

const TODOS_STORAGE_KEY = '@offline_todos';

export function TodoScreen() {
  const [newTodoTitle, setNewTodoTitle] = useState('');
  const todos = useAppSelector(selectTodos);
  const todosHydrated = useAppSelector(selectTodosHydrated);
  const totalTodosCount = useAppSelector(selectTotalTodosCount);
  const completedTodosCount = useAppSelector(selectCompletedTodosCount);
  const completionRatio = useAppSelector(selectCompletionRatio);
  const dispatch = useAppDispatch();

  useEffect(() => {
    const hydrate = async () => {
      try {
        const rawValue = await AsyncStorage.getItem(TODOS_STORAGE_KEY);
        if (!rawValue) {
          dispatch(markTodosHydrated());
          return;
        }

        const parsedValue = JSON.parse(rawValue);
        if (Array.isArray(parsedValue)) {
          dispatch(hydrateTodos(parsedValue));
          return;
        }
      } catch (error) {
        console.warn('Failed to hydrate todos from storage', error);
      }

      dispatch(markTodosHydrated());
    };

    hydrate();
  }, [dispatch]);

  useEffect(() => {
    if (!todosHydrated) {
      return;
    }

    AsyncStorage.setItem(TODOS_STORAGE_KEY, JSON.stringify(todos)).catch(
      error => {
        console.warn('Failed to persist todos to storage', error);
      },
    );
  }, [todos, todosHydrated]);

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

      <TodoProgress
        completedCount={completedTodosCount}
        totalCount={totalTodosCount}
        completionRatio={completionRatio}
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
    marginTop: 14,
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
