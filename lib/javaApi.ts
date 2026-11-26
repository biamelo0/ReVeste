/**
 * Cliente de Integração com a API RESTful Java Spring Boot do ReVeste.
 * Conecta o Front-end (Next.js / React) ao Back-end Java (porta 8080).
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
  id: number;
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
 * Verifica se a API Java Spring Boot está em execução e acessível.
 */
export async function checkJavaApiHealth(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(`${JAVA_API_BASE_URL}/api/itens`, {
      method: "GET",
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * GET /api/itens - Retorna todos os itens cadastrados no back-end Java.
 */
export async function listarItensJava(categoria?: string): Promise<ItemDoacaoJava[]> {
  const url = categoria
    ? `${JAVA_API_BASE_URL}/api/itens?categoria=${encodeURIComponent(categoria)}`
    : `${JAVA_API_BASE_URL}/api/itens`;

  const res = await fetch(url, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.message || `Erro ao carregar itens (${res.status})`);
  }

  return res.json();
}

/**
 * GET /api/itens/{id} - Busca um item específico por ID.
 */
export async function buscarItemPorIdJava(id: number): Promise<ItemDoacaoJava> {
  const res = await fetch(`${JAVA_API_BASE_URL}/api/itens/${id}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.message || `Item #${id} não encontrado (${res.status})`);
  }

  return res.json();
}

/**
 * POST /api/itens - Cadastra um novo item de doação.
 */
export async function criarItemJava(dados: ItemDoacaoInput): Promise<ItemDoacaoJava> {
  const token = getStoredToken();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${JAVA_API_BASE_URL}/api/itens`, {
    method: "POST",
    headers,
    body: JSON.stringify(dados),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    const errorMsg =
      errorBody.details && Array.isArray(errorBody.details)
        ? errorBody.details.join(", ")
        : errorBody.message || `Erro ao criar item (${res.status})`;
    throw new Error(errorMsg);
  }

  return res.json();
}

/**
 * PUT /api/itens/{id} - Atualiza um item existente pelo ID.
 */
export async function atualizarItemJava(
  id: number,
  dados: ItemDoacaoInput
): Promise<ItemDoacaoJava> {
  const token = getStoredToken();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${JAVA_API_BASE_URL}/api/itens/${id}`, {
    method: "PUT",
    headers,
    body: JSON.stringify(dados),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    const errorMsg =
      errorBody.details && Array.isArray(errorBody.details)
        ? errorBody.details.join(", ")
        : errorBody.message || `Erro ao atualizar item (${res.status})`;
    throw new Error(errorMsg);
  }

  return res.json();
}

/**
 * DELETE /api/itens/{id} - Exclui um item específico pelo ID.
 */
export async function deletarItemJava(id: number): Promise<void> {
  const token = getStoredToken();
  const headers: Record<string, string> = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${JAVA_API_BASE_URL}/api/itens/${id}`, {
    method: "DELETE",
    headers,
  });

  if (!res.ok && res.status !== 204) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.message || `Erro ao excluir item #${id} (${res.status})`);
  }
}

// ===================================================================
// Endpoints de Autenticação e Gestão de Usuários no Banco Java
// ===================================================================

export interface UsuarioJava {
  id: number;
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
 * POST /api/auth/cadastro - Cadastra um novo usuário diretamente no banco de dados com BCrypt e JWT.
 */
export async function cadastrarUsuarioApi(dados: UsuarioCadastroInput): Promise<UsuarioJava> {
  const res = await fetch(`${JAVA_API_BASE_URL}/api/auth/cadastro`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    const errorMsg =
      errorBody.details && Array.isArray(errorBody.details)
        ? errorBody.details.join(", ")
        : errorBody.message || `Erro ao cadastrar usuário (${res.status})`;
    throw new Error(errorMsg);
  }

  const usuario: UsuarioJava = await res.json();
  if (usuario.token) {
    setStoredToken(usuario.token);
  }
  return usuario;
}

/**
 * POST /api/auth/login - Autentica o usuário com verificação BCrypt e retorna Token JWT.
 */
export async function loginUsuarioApi(email: string, senha: string): Promise<UsuarioJava> {
  const res = await fetch(`${JAVA_API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, senha }),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.message || "E-mail ou senha incorretos.");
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
  const res = await fetch(`${JAVA_API_BASE_URL}/api/auth/validar-token`, {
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
 * PUT /api/usuarios/{id}/pontos - Adiciona pontos e peças doadas diretamente no banco.
 */
export async function adicionarPontosUsuarioApi(id: number, pontos: number, pecas: number): Promise<UsuarioJava> {
  const res = await fetch(`${JAVA_API_BASE_URL}/api/usuarios/${id}/pontos?pontos=${pontos}&pecas=${pecas}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.message || "Erro ao atualizar pontos do usuário no banco.");
  }

  return res.json();
}

// ===================================================================
// Endpoints de Campanhas Solidárias no Back-end Java
// ===================================================================

export interface CampanhaJava {
  id: number;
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
 * GET /api/campanhas - Retorna todas as campanhas solidárias do back-end Java.
 */
export async function listarCampanhasJava(): Promise<CampanhaJava[]> {
  const res = await fetch(`${JAVA_API_BASE_URL}/api/campanhas`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.message || `Erro ao carregar campanhas (${res.status})`);
  }

  return res.json();
}

/**
 * POST /api/campanhas - Cria uma nova campanha solidária no back-end Java.
 */
export async function criarCampanhaJava(dados: CampanhaInput): Promise<CampanhaJava> {
  const token = getStoredToken();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${JAVA_API_BASE_URL}/api/campanhas`, {
    method: "POST",
    headers,
    body: JSON.stringify(dados),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    const errorMsg =
      errorBody.details && Array.isArray(errorBody.details)
        ? errorBody.details.join(", ")
        : errorBody.message || `Erro ao criar campanha (${res.status})`;
    throw new Error(errorMsg);
  }

  return res.json();
}
