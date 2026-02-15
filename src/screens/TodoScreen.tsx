import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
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
  restoreTodo,
  selectCompletedTodosCount,
  selectCompletionRatio,
  selectTotalTodosCount,
  selectTodos,
  selectTodosHydrated,
  type Todo,
  toggleTodo,
} from '../store/todosSlice';

type UndoState = {
  todo: Todo;
  index: number;
};

const TODOS_STORAGE_KEY = '@offline_todos';
const UNDO_TIMEOUT_MS = 2000;

export function TodoScreen() {
  const [newTodoTitle, setNewTodoTitle] = useState('');
  const [undoState, setUndoState] = useState<UndoState | null>(null);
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

  useEffect(() => {
    if (!undoState) {
      return;
    }

    const timeoutId = setTimeout(() => {
      setUndoState(null);
    }, UNDO_TIMEOUT_MS);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [undoState]);

  const handleAddTodo = useCallback(() => {
    const trimmedTitle = newTodoTitle.trim();
    if (!trimmedTitle) {
      return;
    }

    dispatch(addTodo(trimmedTitle));
    setNewTodoTitle('');
  }, [dispatch, newTodoTitle]);

  const handleToggleTodo = useCallback((id: string) => {
    dispatch(toggleTodo(id));
  }, [dispatch]);

  const handleDeleteTodo = useCallback((id: string) => {
    const todoIndex = todos.findIndex(item => item.id === id);
    if (todoIndex === -1) {
      return;
    }

    const todoToDelete = todos[todoIndex];
    dispatch(deleteTodo(id));
    setUndoState({
      todo: todoToDelete,
      index: todoIndex,
    });
  }, [dispatch, todos]);

  const handleUndoDelete = useCallback(() => {
    if (!undoState) {
      return;
    }

    dispatch(restoreTodo(undoState));
    setUndoState(null);
  }, [dispatch, undoState]);

  const handleSaveEditTodo = useCallback((id: string, title: string) => {
    if (!title.trim()) {
      return;
    }

    dispatch(editTodo({ id, title }));
  }, [dispatch]);

  const keyExtractor = useCallback((item: Todo) => item.id, []);

  const renderTodoItem = useCallback(
    ({ item }: { item: Todo }) => (
      <TodoItem
        todo={item}
        onToggle={handleToggleTodo}
        onDelete={handleDeleteTodo}
        onSaveEdit={handleSaveEditTodo}
      />
    ),
    [handleDeleteTodo, handleSaveEditTodo, handleToggleTodo],
  );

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

      {undoState ? (
        <View style={styles.undoBanner}>
          <Text style={styles.undoText} numberOfLines={1}>
            Deleted "{undoState.todo.title}"
          </Text>
          <Pressable onPress={handleUndoDelete} style={styles.undoButton}>
            <Text style={styles.undoButtonText}>Undo</Text>
          </Pressable>
        </View>
      ) : null}

      <FlatList
        data={todos}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        renderItem={renderTodoItem}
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
    marginTop: 12,
    paddingBottom: 24,
    flexGrow: 1,
  },
  undoBanner: {
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#101828',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  undoText: {
    flex: 1,
    color: '#F9FAFB',
    fontSize: 13,
  },
  undoButton: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#1D2939',
  },
  undoButtonText: {
    color: '#93C5FD',
    fontWeight: '700',
    fontSize: 13,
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
