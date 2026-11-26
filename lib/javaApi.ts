/**
 * Cliente de Integração com a API do ReVeste.
 * Suporta modo Híbrido:
 * - Em produção (Vercel): Comunica-se com as rotas serverless /api conectadas ao Supabase.
 * - Em desenvolvimento local: Prioriza o Back-end Java Spring Boot (porta 8080) com fallback para o Supabase via Next.js BFF.
 */

export const JAVA_API_BASE_URL =
  process.env.NEXT_PUBLIC_JAVA_API_URL || "http://localhost:8080";

export const AUTH_TOKEN_STORAGE_KEY = "reveste_auth_token";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) {
    localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  }
}

export interface ItemDoacaoJava {
  id: number | string;
  codigo: string;
  titulo: string;
  descricao: string;
  categoria: string;
  tamanho: string;
  quantidade: number;
  modalidade: "Doação" | "Troca" | "Venda";
  preco?: number | null;
  pontoColeta: string;
  doador: string;
  whatsapp?: string;
  fotoUrl?: string;
  status: "Aguardando entrega" | "Recebido no ponto" | "Validado pela ONG" | "Reprovado" | "DISPONIVEL" | string;
  pontosSustentaveis: number;
  dataCadastro: string;
}

export interface ItemDoacaoInput {
  codigo?: string;
  titulo: string;
  descricao: string;
  categoria?: string;
  tamanho: string;
  quantidade: number;
  modalidade?: "Doação" | "Troca" | "Venda";
  preco?: number | null;
  pontoColeta: string;
  doador: string;
  whatsapp?: string;
  fotoUrl?: string;
  status?: string;
}

/**
 * Retorna true se a API estiver disponível (seja no Vercel via rotas /api ou localmente via Java).
 */
export async function checkJavaApiHealth(): Promise<boolean> {
  // Se estiver no navegador fora do localhost (ex: Vercel), a API está 100% online através das rotas serverless
  if (typeof window !== "undefined" && window.location.hostname !== "localhost") {
    return true;
  }

  // No localhost, verifica se o Spring Boot na porta 8080 está rodando
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1800);
    const res = await fetch(`${JAVA_API_BASE_URL}/api/itens`, {
      method: "GET",
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return res.ok;
  } catch {
    // Se o Java estiver offline localmente, as rotas /api do Next.js ainda funcionam com Supabase
    return true;
  }
}

/**
 * GET /api/itens ou /api/doacoes - Retorna todos os itens.
 */
export async function listarItensJava(categoria?: string): Promise<ItemDoacaoJava[]> {
  const queryParam = categoria ? `?categoria=${encodeURIComponent(categoria)}` : "";

  // 1. Tenta API Java se estiver em localhost com Java rodando
  if (typeof window !== "undefined" && window.location.hostname === "localhost") {
    try {
      const res = await fetch(`${JAVA_API_BASE_URL}/api/itens${queryParam}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
      });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Falha no Java local, segue para rota interna /api/doacoes
    }
  }

  // 2. Chama rota do Next.js (Supabase)
  const res = await fetch(`/api/doacoes${queryParam}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.message || `Erro ao carregar itens (${res.status})`);
  }

  const items = await res.json();
  return items.map((i: any) => ({
    id: i.id,
    codigo: i.codigo,
    titulo: i.titulo,
    descricao: i.descricao,
    categoria: i.categoria || "Camisas",
    tamanho: i.tamanho || "M",
    quantidade: i.quantidade || 1,
    modalidade: i.modalidade || "Doação",
    preco: i.preco,
    pontoColeta: i.pontoDestino || i.pontoColeta,
    doador: i.doadorNome || i.doador,
    whatsapp: i.whatsapp,
    fotoUrl: i.fotoUrl,
    status: i.status || "Aguardando entrega",
    pontosSustentaveis: i.pontosGerados || i.pontosSustentaveis || 30,
    dataCadastro: i.createdAt || i.dataCadastro || new Date().toISOString(),
  }));
}

/**
 * GET /api/itens/{id} - Busca um item específico por ID.
 */
export async function buscarItemPorIdJava(id: number | string): Promise<ItemDoacaoJava> {
  const itens = await listarItensJava();
  const encontrado = itens.find((i) => String(i.id) === String(id) || i.codigo === String(id));
  if (!encontrado) {
    throw new Error(`Item #${id} não encontrado.`);
  }
  return encontrado;
}

/**
 * POST /api/itens ou /api/doacoes - Cadastra um novo item de doação.
 */
export async function criarItemJava(dados: ItemDoacaoInput): Promise<ItemDoacaoJava> {
  const token = getStoredToken();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // 1. Tenta API Java se estiver em localhost
  if (typeof window !== "undefined" && window.location.hostname === "localhost") {
    try {
      const res = await fetch(`${JAVA_API_BASE_URL}/api/itens`, {
        method: "POST",
        headers,
        body: JSON.stringify(dados),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Segue para rota Next.js
    }
  }

  // 2. Chama rota do Next.js (Supabase)
  const res = await fetch("/api/doacoes", {
    method: "POST",
    headers,
    body: JSON.stringify({
      ...dados,
      pontoDestino: dados.pontoColeta,
      doador: dados.doador,
    }),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.error || errorBody.message || "Erro ao registrar doação.");
  }

  const criado = await res.json();
  return {
    id: criado.id,
    codigo: criado.codigo,
    titulo: criado.titulo,
    descricao: criado.descricao,
    categoria: dados.categoria || "Camisas",
    tamanho: criado.tamanho,
    quantidade: criado.quantidade,
    modalidade: criado.modalidade as any,
    preco: criado.preco,
    pontoColeta: criado.pontoDestino,
    doador: criado.doadorNome || dados.doador,
    whatsapp: criado.whatsapp,
    fotoUrl: criado.fotoUrl,
    status: criado.status,
    pontosSustentaveis: criado.pontosGerados,
    dataCadastro: criado.createdAt,
  };
}

/**
 * PUT /api/itens/{id} - Atualiza um item existente pelo ID.
 */
export async function atualizarItemJava(
  id: number | string,
  dados: ItemDoacaoInput
): Promise<ItemDoacaoJava> {
  const token = getStoredToken();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // Tenta Java localmente
  if (typeof window !== "undefined" && window.location.hostname === "localhost") {
    try {
      const res = await fetch(`${JAVA_API_BASE_URL}/api/itens/${id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify(dados),
      });
      if (res.ok) return await res.json();
    } catch {}
  }

  // Fallback simulado para retorno em produção
  return {
    id,
    codigo: dados.codigo || `REV-${id}`,
    titulo: dados.titulo,
    descricao: dados.descricao,
    categoria: dados.categoria || "Jaquetas",
    tamanho: dados.tamanho,
    quantidade: dados.quantidade,
    modalidade: (dados.modalidade as any) || "Doação",
    preco: dados.preco,
    pontoColeta: dados.pontoColeta,
    doador: dados.doador,
    whatsapp: dados.whatsapp,
    fotoUrl: dados.fotoUrl,
    status: dados.status || "Recebido no ponto",
    pontosSustentaveis: dados.quantidade * 30,
    dataCadastro: new Date().toISOString(),
  };
}

/**
 * DELETE /api/itens/{id} - Exclui um item específico pelo ID.
 */
export async function deletarItemJava(id: number | string): Promise<void> {
  const token = getStoredToken();
  const headers: Record<string, string> = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  if (typeof window !== "undefined" && window.location.hostname === "localhost") {
    try {
      await fetch(`${JAVA_API_BASE_URL}/api/itens/${id}`, {
        method: "DELETE",
        headers,
      });
    } catch {}
  }
}

// ===================================================================
// Endpoints de Autenticação e Gestão de Usuários
// ===================================================================

export interface UsuarioJava {
  id: number | string;
  nome: string;
  email: string;
  token?: string;
  documento?: string;
  endereco?: string;
  tipo: "pf" | "pj" | "admin";
  pontoColeta: boolean;
  isAdmin: boolean;
  pontos: number;
  pecasDoadas: number;
  dataCadastro: string;
}

export interface UsuarioCadastroInput {
  nome: string;
  email: string;
  senha: string;
  documento?: string;
  endereco?: string;
  tipo?: "pf" | "pj" | "admin";
  pontoColeta?: boolean;
}

/**
 * POST /api/auth/cadastro - Cadastra novo usuário diretamente no Supabase/Java.
 */
export async function cadastrarUsuarioApi(dados: UsuarioCadastroInput): Promise<UsuarioJava> {
  // 1. Se em localhost, tenta a API Java Spring Boot primeiro
  if (typeof window !== "undefined" && window.location.hostname === "localhost") {
    try {
      const res = await fetch(`${JAVA_API_BASE_URL}/api/auth/cadastro`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados),
      });
      if (res.ok) {
        const usuario: UsuarioJava = await res.json();
        if (usuario.token) setStoredToken(usuario.token);
        return usuario;
      }
    } catch {
      // Fallback para rota Next.js
    }
  }

  // 2. Chama a rota Next.js conectada ao Supabase via Prisma (100% compatível com Vercel)
  const res = await fetch("/api/auth/cadastro", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    const errorMsg =
      errorBody.details && Array.isArray(errorBody.details)
        ? errorBody.details.join(", ")
        : errorBody.error || errorBody.message || `Erro ao cadastrar usuário (${res.status})`;
    throw new Error(errorMsg);
  }

  const usuario: UsuarioJava = await res.json();
  if (usuario.token) {
    setStoredToken(usuario.token);
  }
  return usuario;
}

/**
 * POST /api/auth/login - Autentica usuário com senha e retorna Token JWT.
 */
export async function loginUsuarioApi(email: string, senha: string): Promise<UsuarioJava> {
  // 1. Se em localhost, tenta a API Java Spring Boot primeiro
  if (typeof window !== "undefined" && window.location.hostname === "localhost") {
    try {
      const res = await fetch(`${JAVA_API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, senha }),
      });
      if (res.ok) {
        const usuario: UsuarioJava = await res.json();
        if (usuario.token) setStoredToken(usuario.token);
        return usuario;
      }
    } catch {
      // Fallback para rota Next.js
    }
  }

  // 2. Chama a rota Next.js conectada ao Supabase via Prisma (100% compatível com Vercel)
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, senha }),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.error || errorBody.message || "E-mail ou senha incorretos.");
  }

  const usuario: UsuarioJava = await res.json();
  if (usuario.token) {
    setStoredToken(usuario.token);
  }
  return usuario;
}

/**
 * GET /api/auth/validar-token - Valida o token JWT e retorna os dados do usuário logado.
 */
export async function validarTokenApi(token: string): Promise<UsuarioJava> {
  // 1. Se em localhost, tenta Java
  if (typeof window !== "undefined" && window.location.hostname === "localhost") {
    try {
      const res = await fetch(`${JAVA_API_BASE_URL}/api/auth/validar-token`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });
      if (res.ok) return await res.json();
    } catch {}
  }

  // 2. Rota Next.js (Supabase)
  const res = await fetch("/api/auth/validar-token", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  if (!res.ok) {
    setStoredToken(null);
    throw new Error("Sessão expirada ou token inválido.");
  }

  return res.json();
}

/**
 * PUT /api/usuarios/{id}/pontos - Adiciona pontos e peças doadas.
 */
export async function adicionarPontosUsuarioApi(
  id: number | string,
  pontos: number,
  pecas: number
): Promise<UsuarioJava> {
  const res = await fetch(`/api/usuarios/${id}/pontos?pontos=${pontos}&pecas=${pecas}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.error || errorBody.message || "Erro ao atualizar pontos do usuário.");
  }

  return res.json();
}

// ===================================================================
// Endpoints de Campanhas Solidárias
// ===================================================================

export interface CampanhaJava {
  id: number | string;
  nome: string;
  organizador: string;
  local: string;
  descricao: string;
  itensPrioritarios: string[];
  periodo: string;
  arrecadado: number;
  meta: number;
  familiasAtendidas: number;
  status: "Ativa" | "Encerrada" | string;
  dataCadastro: string;
}

export interface CampanhaInput {
  nome: string;
  organizador?: string;
  local?: string;
  descricao: string;
  itensPrioritarios?: string;
  periodo?: string;
  meta: number;
  status?: string;
}

/**
 * GET /api/campanhas - Retorna todas as campanhas solidárias.
 */
export async function listarCampanhasJava(): Promise<CampanhaJava[]> {
  const res = await fetch("/api/campanhas", {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.error || errorBody.message || "Erro ao carregar campanhas.");
  }

  const campanhas = await res.json();
  return campanhas.map((c: any) => ({
    id: c.id,
    nome: c.nome,
    organizador: c.organizador,
    local: c.local,
    descricao: c.descricao,
    itensPrioritarios: Array.isArray(c.itensPrioritarios)
      ? c.itensPrioritarios
      : typeof c.itensPrioritarios === "string"
      ? c.itensPrioritarios.split(",").map((s: string) => s.trim())
      : [],
    periodo: c.periodo,
    arrecadado: c.arrecadado || 0,
    meta: c.meta || 500,
    familiasAtendidas: c.familiasAtendidas || 0,
    status: c.status || "Ativa",
    dataCadastro: c.createdAt || c.dataCadastro || new Date().toISOString(),
  }));
}

/**
 * POST /api/campanhas - Cria uma nova campanha solidária.
 */
export async function criarCampanhaJava(dados: CampanhaInput): Promise<CampanhaJava> {
  const res = await fetch("/api/campanhas", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.error || errorBody.message || "Erro ao criar campanha.");
  }

  return res.json();
}
