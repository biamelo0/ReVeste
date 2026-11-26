import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyJwt } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get("Authorization");
    const payload = verifyJwt(authHeader);

    if (!payload || !payload.sub) {
      return NextResponse.json(
        { error: "Token JWT inválido, expirado ou ausente." },
        { status: 401 }
      );
    }

    const email = String(payload.sub);
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Usuário do token não localizado." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      id: user.id,
      nome: user.nome,
      email: user.email,
      documento: user.documento,
      endereco: user.endereco,
      tipo: user.tipo,
      pontoColeta: user.pontoColeta,
      isAdmin: user.isAdmin,
      pontos: user.pontos,
      pecasDoadas: user.pecasDoadas,
      dataCadastro: user.createdAt.toISOString(),
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Erro ao validar token";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
