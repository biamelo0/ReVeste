import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const usuarios = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        nome: true,
        email: true,
        documento: true,
        endereco: true,
        tipo: true,
        isAdmin: true,
        pontoColeta: true,
        pontos: true,
        pecasDoadas: true,
        createdAt: true,
      },
    });
    return NextResponse.json(usuarios);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Erro ao listar usuários";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
