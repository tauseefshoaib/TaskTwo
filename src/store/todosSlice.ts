import {createSelector, createSlice, nanoid, type PayloadAction} from '@reduxjs/toolkit';
import type {RootState} from './store';

export type Todo = {
  id: string;
  title: string;
  completed: boolean;
  createdAt: number;
  updatedAt: number;
};

type TodosState = {
  items: Todo[];
  hydrated: boolean;
};

const initialState: TodosState = {
  items: [],
  hydrated: false,
};

const todosSlice = createSlice({
  name: 'todos',
  initialState,
  reducers: {
    addTodo: {
      reducer: (state, action: PayloadAction<Todo>) => {
        state.items.unshift(action.payload);
      },
      prepare: (title: string) => {
        const timestamp = Date.now();

        return {
          payload: {
            id: nanoid(),
            title: title.trim(),
            completed: false,
            createdAt: timestamp,
            updatedAt: timestamp,
          },
        };
      },
    },

    editTodo: (
      state,
      action: PayloadAction<{
        id: string;
        title: string;
      }>,
    ) => {
      const item = state.items.find(todo => todo.id === action.payload.id);
      if (!item) {
        return;
      }

      item.title = action.payload.title.trim();
      item.updatedAt = Date.now();
    },

    toggleTodo: (state, action: PayloadAction<string>) => {
      const item = state.items.find(todo => todo.id === action.payload);
      if (!item) {
        return;
      }

      item.completed = !item.completed;
      item.updatedAt = Date.now();
    },
    
    deleteTodo: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(todo => todo.id !== action.payload);
    },

    restoreTodo: (
      state,
      action: PayloadAction<{
        todo: Todo;
        index: number;
      }>,
    ) => {
      const {todo, index} = action.payload;
      const boundedIndex = Math.max(0, Math.min(index, state.items.length));
      state.items.splice(boundedIndex, 0, todo);
    },

    hydrateTodos: (state, action: PayloadAction<Todo[]>) => {
      state.items = action.payload;
      state.hydrated = true;
    },
    
    markTodosHydrated: state => {
      state.hydrated = true;
    },
  },
});

export const {
  addTodo,
  editTodo,
  toggleTodo,
  deleteTodo,
  restoreTodo,
  hydrateTodos,
  markTodosHydrated,
} = todosSlice.actions;
export const todosReducer = todosSlice.reducer;

export const selectTodos = (state: RootState) => state.todos.items;
export const selectTodosHydrated = (state: RootState) => state.todos.hydrated;

export const selectTotalTodosCount = createSelector([selectTodos], todos => todos.length);

export const selectCompletedTodosCount = createSelector(
  [selectTodos],
  todos => todos.filter(todo => todo.completed).length,
);

export const selectCompletionRatio = createSelector(
  [selectCompletedTodosCount, selectTotalTodosCount],
  (completedCount, totalCount) => {
    if (totalCount === 0) {
      return 0;
    }

    return completedCount / totalCount;
  },
);
