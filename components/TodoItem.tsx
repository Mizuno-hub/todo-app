import type { Todo } from "@/types/Todo";

type Props = {
  todo: Todo;
  onDelete: (id: number) => void;
  onToggle: (id: number) => void;
};

export default function TodoItem({
  todo,
  onDelete,
  onToggle,
}: Props) {
  return (
    <li>
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
      />

      <span
        style={{
          textDecoration: todo.completed
            ? "line-through"
            : "none",
        }}
      >
        {todo.title}
      </span>

      <button
        onClick={() => onDelete(todo.id)}
      >
        削除
      </button>
    </li>
  );
}