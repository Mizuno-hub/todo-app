"use client";

import { useEffect, useState } from "react";
import type { Todo } from "@/types/Todo";
import TodoItem from "@/components/TodoItem";

export default function Home() {
  const [inputValue, setInputValue] = useState("");
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchTodos() {
      try {
        const response = await fetch("/api/todos");

        if (!response.ok) {
          throw new Error("Todoの取得に失敗しました。");
        }

        const data: Todo[] = await response.json();

        setTodos(data);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchTodos();
  }, []);
  async function addTodo() {
    const title = inputValue.trim();

    if (title === "") {
      return;
    }

    try {
      const response = await fetch("/api/todos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
        }),
      });

      if (!response.ok) {
        throw new Error("Todoの追加に失敗しました。");
      }

      const newTodo: Todo = await response.json();

      setTodos((currentTodos) => [
        newTodo,
        ...currentTodos,
      ]);

      setInputValue("");
    } catch (error) {
      console.error(error);
    }
  }

  async function deleteTodo(id: number) {
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Todoの削除に失敗しました。");
      }

      setTodos((currentTodos) =>
        currentTodos.filter((todo) => todo.id !== id),
      );
    } catch (error) {
      console.error(error);
    }
  }

  async function toggleTodo(id: number) {
    const targetTodo = todos.find((todo) => todo.id === id);

    if (!targetTodo) {
      return;
    }

    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          completed: !targetTodo.completed,
        }),
      });

      if (!response.ok) {
        throw new Error("Todoの更新に失敗しました。");
      }

      const updatedTodo: Todo = await response.json();

      setTodos((currentTodos) =>
        currentTodos.map((todo) =>
          todo.id === updatedTodo.id ? updatedTodo : todo,
        ),
      );
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <main>
      <h1>Todoアプリ</h1>

      <div>
        <input
          type="text"
          placeholder="やることを入力してください"
          value={inputValue}
          onChange={(event) => {
            setInputValue(event.target.value);
          }}
        />

        <button onClick={addTodo}>
          追加
        </button>
      </div>

      <p>現在の入力内容：{inputValue}</p>

      <hr />

      <h2>Todo一覧</h2>

      {isLoading ? (
        <p>読み込み中...</p>
      ) : (
        <ul>
          {todos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onDelete={deleteTodo}
              onToggle={toggleTodo}
            />
          ))}
        </ul>
      )}
    </main>
  );
}