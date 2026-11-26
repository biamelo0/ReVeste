import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export function generateStaticParams() {
  return [{ id: "1" }];
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(req.url);
    const pontosToAdd = parseInt(searchParams.get("pontos") || "0", 10);
    const pecasToAdd = parseInt(searchParams.get("pecas") || "0", 10);

    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        pontos: { increment: pontosToAdd },
        pecasDoadas: { increment: pecasToAdd },
      },
    });

    return NextResponse.json({
      id: updated.id,
      nome: updated.nome,
      email: updated.email,
      documento: updated.documento,
      endereco: updated.endereco,
      tipo: updated.tipo,
      isAdmin: updated.isAdmin,
      pontoColeta: updated.pontoColeta,
      pontos: updated.pontos,
      pecasDoadas: updated.pecasDoadas,
      dataCadastro: updated.createdAt.toISOString(),
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Erro ao atualizar pontos";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
