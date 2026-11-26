import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { JAVA_API_BASE_URL } from "@/lib/javaApi";

export const dynamic = "force-dynamic";

export async function GET() {
  // 1. Tenta obter da API Java Spring Boot (fonte unificada de dados)
  try {
    const javaRes = await fetch(`${JAVA_API_BASE_URL}/api/campanhas`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (javaRes.ok) {
      const campanhasJava = await javaRes.json();
      return NextResponse.json(campanhasJava);
    }
  } catch {
    // API Java offline, usa fallback Prisma
  }

  // 2. Fallback resiliente com Prisma
  try {
    const campanhas = await prisma.campanha.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(campanhas);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Erro ao buscar campanhas";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const data = await req.json();

    // 1. Tenta persistir no back-end Java Spring Boot
    try {
      const javaRes = await fetch(`${JAVA_API_BASE_URL}/api/campanhas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: data.nome,
          organizador: data.organizador || "Instituição Parceira",
          local: data.local || "Itapetininga/SP",
          descricao: data.descricao,
          itensPrioritarios: Array.isArray(data.itensPrioritarios)
            ? data.itensPrioritarios.join(", ")
            : data.itensPrioritarios || "",
          periodo: data.periodo || "Em andamento",
          meta: Number(data.meta) || 500,
          status: "Ativa",
        }),
      });

      if (javaRes.ok) {
        const criadaJava = await javaRes.json();
        return NextResponse.json(criadaJava, { status: 201 });
      }
    } catch {
      // API Java offline, salva no Prisma
    }

    // 2. Fallback resiliente com Prisma
    const nova = await prisma.campanha.create({
      data: {
        nome: data.nome,
        organizador: data.organizador || "Instituição Parceira",
        local: data.local || "Itapetininga/SP",
        descricao: data.descricao,
        itensPrioritarios: data.itensPrioritarios || [],
        periodo: data.periodo,
        meta: Number(data.meta) || 500,
        status: "Ativa",
      },
    });
    return NextResponse.json(nova, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Erro ao criar campanha";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
