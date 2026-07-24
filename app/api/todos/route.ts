import { sql } from "@/lib/db";

export async function GET() {
  try {
    const todos = await sql`
      SELECT
        id::integer AS id,
        title,
        completed,
        created_at
      FROM todos
      ORDER BY created_at DESC
    `;

    return Response.json(todos);
  } catch (error) {
    console.error("Todoの取得に失敗しました。", error);

    return Response.json(
      {
        message: "Todoの取得に失敗しました。",
      },
      {
        status: 500,
      },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const title =
      typeof body.title === "string"
        ? body.title.trim()
        : "";

    if (title === "") {
      return Response.json(
        {
          message: "Todoを入力してください。",
        },
        {
          status: 400,
        },
      );
    }

    if (title.length > 100) {
      return Response.json(
        {
          message: "Todoは100文字以内で入力してください。",
        },
        {
          status: 400,
        },
      );
    }

    const insertedTodos = await sql`
      INSERT INTO todos (title)
      VALUES (${title})
      RETURNING
        id::integer AS id,
        title,
        completed,
        created_at
    `;

    const newTodo = insertedTodos[0];

    return Response.json(newTodo, {
      status: 201,
    });
  } catch (error) {
    console.error("Todoの追加に失敗しました。", error);

    return Response.json(
      {
        message: "Todoの追加に失敗しました。",
      },
      {
        status: 500,
      },
    );
  }
}