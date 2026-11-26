import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { JAVA_API_BASE_URL } from "@/lib/javaApi";

export const dynamic = "force-dynamic";

export async function GET() {
  // 1. Tenta obter da API Java Spring Boot (fonte unificada de dados)
  try {
    const javaRes = await fetch(`${JAVA_API_BASE_URL}/api/itens`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (javaRes.ok) {
      const itensJava = await javaRes.json();
      return NextResponse.json(itensJava);
    }
  } catch {
    // API Java offline, usa fallback Prisma
  }

  // 2. Fallback com Prisma
  try {
    const doacoes = await prisma.doacao.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(doacoes);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Erro ao buscar doações";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const codigo = data.codigo || `REV-${Math.floor(1000 + Math.random() * 9000)}`;
    const pontosGerados = (Number(data.quantidade) || 1) * 30;

    // 1. Tenta persistir no back-end Java Spring Boot
    try {
      const javaRes = await fetch(`${JAVA_API_BASE_URL}/api/itens`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          codigo,
          titulo: data.titulo,
          descricao: data.descricao,
          categoria: data.categoria || "Camisas",
          tamanho: data.tamanho || "M",
          quantidade: Number(data.quantidade) || 1,
          modalidade: data.modalidade || "Doação",
          preco: data.preco ? Number(data.preco) : null,
          pontoColeta: data.pontoDestino || "Faculdade de Tecnologia (FATEC)",
          doador: data.doador || "Beatriz Melo",
          whatsapp: data.whatsapp || "15999990000",
          fotoUrl: data.fotoUrl,
          status: "Aguardando entrega",
        }),
      });

      if (javaRes.ok) {
        const criadoJava = await javaRes.json();
        return NextResponse.json(criadoJava, { status: 201 });
      }
    } catch {
      // API Java offline, salva no Prisma
    }

    // 2. Fallback com Prisma
    const nova = await prisma.doacao.create({
      data: {
        codigo,
        titulo: data.titulo,
        descricao: data.descricao,
        quantidade: Number(data.quantidade) || 1,
        tamanho: data.tamanho || "M",
        modalidade: data.modalidade || "Doação",
        preco: data.preco ? Number(data.preco) : null,
        pontoDestino: data.pontoDestino,
        whatsapp: data.whatsapp,
        doadorNome: data.doador || "Beatriz Melo",
        fotoUrl: data.fotoUrl,
        status: "Aguardando entrega",
        pontosGerados,
        campanhaId: data.campanhaId || null,
      },
    });

    return NextResponse.json(nova, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Erro ao registrar doação";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
