import { sql } from "@/lib/db";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function PATCH(
  request: Request,
  { params }: RouteContext,
) {
  try {
    const { id: idText } = await params;
    const id = Number(idText);

    if (!Number.isInteger(id) || id <= 0) {
      return Response.json(
        {
          message: "正しいTodo IDを指定してください。",
        },
        {
          status: 400,
        },
      );
    }

    const body = await request.json();

    if (typeof body.completed !== "boolean") {
      return Response.json(
        {
          message: "completedにはtrueまたはfalseを指定してください。",
        },
        {
          status: 400,
        },
      );
    }

    const updatedTodos = await sql`
      UPDATE todos
      SET completed = ${body.completed}
      WHERE id = ${id}
      RETURNING
        id::integer AS id,
        title,
        completed,
        created_at
    `;

    if (updatedTodos.length === 0) {
      return Response.json(
        {
          message: "指定されたTodoが見つかりません。",
        },
        {
          status: 404,
        },
      );
    }

    return Response.json(updatedTodos[0]);
  } catch (error) {
    console.error("Todoの更新に失敗しました。", error);

    return Response.json(
      {
        message: "Todoの更新に失敗しました。",
      },
      {
        status: 500,
      },
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: RouteContext,
) {
  try {
    const { id: idText } = await params;
    const id = Number(idText);

    if (!Number.isInteger(id) || id <= 0) {
      return Response.json(
        {
          message: "正しいTodo IDを指定してください。",
        },
        {
          status: 400,
        },
      );
    }

    const deletedTodos = await sql`
      DELETE FROM todos
      WHERE id = ${id}
      RETURNING id::integer AS id
    `;

    if (deletedTodos.length === 0) {
      return Response.json(
        {
          message: "指定されたTodoが見つかりません。",
        },
        {
          status: 404,
        },
      );
    }

    return new Response(null, {
      status: 204,
    });
  } catch (error) {
    console.error("Todoの削除に失敗しました。", error);

    return Response.json(
      {
        message: "Todoの削除に失敗しました。",
      },
      {
        status: 500,
      },
    );
  }
}