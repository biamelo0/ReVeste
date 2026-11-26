import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword, hashPassword, signJwt } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const { email, senha } = await req.json();
    const emailClean = (email || "").toLowerCase().trim();

    if (!emailClean || !senha) {
      return NextResponse.json(
        { error: "E-mail e senha são obrigatórios." },
        { status: 400 }
      );
    }

    let user = await prisma.user.findUnique({
      where: { email: emailClean },
    });

    // Se usuário não existe no Supabase, cria caso seja conta padrão conhecida da FATEC / Admin
    if (!user) {
      if (emailClean === "admin@reveste.com.br") {
        user = await prisma.user.create({
          data: {
            nome: "Administrador Geral",
            email: "admin@reveste.com.br",
            senha: hashPassword("admin123"),
            tipo: "admin",
            isAdmin: true,
            pontoColeta: true,
            pontos: 9999,
            pecasDoadas: 520,
          },
        });
      } else if (emailClean === "beatriz@fatec.sp.gov.br") {
        user = await prisma.user.create({
          data: {
            nome: "Beatriz Melo",
            email: "beatriz@fatec.sp.gov.br",
            senha: hashPassword("123456"),
            tipo: "pf",
            isAdmin: false,
            pontoColeta: true,
            pontos: 420,
            pecasDoadas: 14,
          },
        });
      } else if (emailClean === "fatec@fatec.sp.gov.br") {
        user = await prisma.user.create({
          data: {
            nome: "Faculdade de Tecnologia (FATEC)",
            email: "fatec@fatec.sp.gov.br",
            senha: hashPassword("fatec123"),
            tipo: "pj",
            isAdmin: false,
            pontoColeta: true,
            pontos: 1500,
            pecasDoadas: 85,
          },
        });
      } else {
        return NextResponse.json(
          { error: "E-mail não encontrado no banco de dados." },
          { status: 404 }
        );
      }
    }

    // Se o usuário foi criado antes sem senha, atualiza agora
    if (!user.senha) {
      const defaultPassword =
        user.isAdmin ? "admin123" : user.tipo === "pj" ? "fatec123" : "123456";
      const isDefault = senha === defaultPassword || senha === "fatec";
      if (!isDefault) {
        return NextResponse.json({ error: "Senha incorreta." }, { status: 400 });
      }
      user = await prisma.user.update({
        where: { id: user.id },
        data: { senha: hashPassword(senha) },
      });
    } else {
      const senhaValida = verifyPassword(senha, user.senha);
      if (!senhaValida) {
        return NextResponse.json({ error: "Senha incorreta." }, { status: 400 });
      }
    }

    const token = signJwt({
      sub: user.email,
      id: user.id,
      nome: user.nome,
      tipo: user.tipo,
      isAdmin: user.isAdmin,
      pontoColeta: user.pontoColeta,
    });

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
      token,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Erro na autenticação";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
