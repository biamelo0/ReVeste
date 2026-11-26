import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, signJwt } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const emailClean = (data.email || "").toLowerCase().trim();

    if (!emailClean) {
      return NextResponse.json({ error: "O e-mail é obrigatório." }, { status: 400 });
    }
    if (!data.senha || data.senha.length < 4) {
      return NextResponse.json({ error: "A senha deve ter no mínimo 4 caracteres." }, { status: 400 });
    }
    if (!data.nome) {
      return NextResponse.json({ error: "O nome é obrigatório." }, { status: 400 });
    }

    const usuarioExistente = await prisma.user.findUnique({
      where: { email: emailClean },
    });

    if (usuarioExistente) {
      return NextResponse.json(
        { error: "Este e-mail já está cadastrado no sistema." },
        { status: 400 }
      );
    }

    const isAdm = emailClean.includes("admin") || emailClean.endsWith("@reveste.com.br");
    const tipo = data.tipo || "pf";
    const pontosIniciais = tipo === "pj" ? 100 : 50;

    const novo = await prisma.user.create({
      data: {
        nome: data.nome,
        email: emailClean,
        senha: hashPassword(data.senha),
        documento: data.documento || null,
        endereco: data.endereco || null,
        tipo,
        isAdmin: isAdm,
        pontoColeta: Boolean(data.pontoColeta),
        pontos: pontosIniciais,
        pecasDoadas: 0,
      },
    });

    const token = signJwt({
      sub: novo.email,
      id: novo.id,
      nome: novo.nome,
      tipo: novo.tipo,
      isAdmin: novo.isAdmin,
      pontoColeta: novo.pontoColeta,
    });

    return NextResponse.json(
      {
        id: novo.id,
        nome: novo.nome,
        email: novo.email,
        documento: novo.documento,
        endereco: novo.endereco,
        tipo: novo.tipo,
        pontoColeta: novo.pontoColeta,
        isAdmin: novo.isAdmin,
        pontos: novo.pontos,
        pecasDoadas: novo.pecasDoadas,
        dataCadastro: novo.createdAt.toISOString(),
        token,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Erro ao cadastrar usuário";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
