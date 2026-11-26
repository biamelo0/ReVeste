"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  checkJavaApiHealth,
  listarItensJava,
  criarItemJava,
  atualizarItemJava,
  deletarItemJava,
  cadastrarUsuarioApi,
  loginUsuarioApi,
  validarTokenApi,
  listarCampanhasJava,
  criarCampanhaJava,
  getStoredToken,
  setStoredToken,
} from "@/lib/javaApi";

export interface UserProfile {
  id?: string;
  nome: string;
  email: string;
  documento: string;
  endereco: string;
  tipo: "pf" | "pj" | "admin";
  isAdmin?: boolean;
  pontoColeta: boolean;
  pontos: number;
  pecasDoadas: number;
  senha?: string;
  isLoggedIn?: boolean;
}

export interface DoacaoItem {
  id: string;
  codigo: string;
  titulo: string;
  descricao: string;
  quantidade: number;
  tamanho: string;
  modalidade: "Doação" | "Troca" | "Venda";
  preco?: number;
  pontoDestino: string;
  doador: string;
  doadorEmail?: string;
  whatsapp?: string;
  dataCriacao: string;
  status: "Aguardando entrega" | "Recebido no ponto" | "Validado pela ONG" | "Reprovado";
  pontosGerados: number;
  fotoUrl?: string;
  motivoReprovacao?: string;
  campanhaId?: string;
}

export interface CampanhaItem {
  id: string;
  nome: string;
  organizador: string;
  local: string;
  descricao: string;
  itensPrioritarios: string[];
  periodo: string;
  arrecadado: number;
  meta: number;
  familiasAtendidas: number;
  status: "Ativa" | "Encerrada";
}

export interface LojaItem {
  id: string;
  nome: string;
  ong: string;
  enderecoRetirada: string;
  descricao: string;
  categoria: "camisa" | "jaqueta" | "ecobag" | "sueter" | "calca" | "cachecol";
  tamanho: string;
  pontos: number;
  corFundo: string;
  corPeca: string;
  resgatado?: boolean;
  voucherCodigo?: string;
}

export interface MovimentacaoItem {
  id: string;
  titulo: string;
  subtitulo: string;
  pontosTexto: string;
  tipo: "credito" | "debito";
}

interface RevesteContextType {
  user: UserProfile;
  isLoggedIn: boolean;
  hydrated: boolean;
  doacoes: DoacaoItem[];
  campanhas: CampanhaItem[];
  itensLoja: LojaItem[];
  movimentacoes: MovimentacaoItem[];
  isJavaApiOnline: boolean;
  recarregarDoacoesJava: () => Promise<void>;
  atualizarDoacao: (id: string, dados: Partial<DoacaoItem>) => Promise<void>;
  deletarDoacao: (id: string) => Promise<void>;
  login: (email: string, senha?: string) => Promise<{ success: boolean; message?: string }>;
  loginAsAdmin: () => void;
  loginAsFatec: () => void;
  logout: () => void;
  resetAllData: () => void;
  alterarStatusDoacaoAdmin: (id: string, novoStatus: DoacaoItem["status"]) => void;
  excluirCampanhaAdmin: (id: string) => void;
  register: (dados: Partial<UserProfile> & { senha?: string }) => Promise<{ success: boolean; message?: string }>;
  updateProfile: (dados: Partial<UserProfile>) => void;
  criarDoacao: (dados: {
    titulo: string;
    descricao: string;
    quantidade: number;
    tamanho: string;
    modalidade: "Doação" | "Troca" | "Venda";
    preco?: number;
    pontoDestino: string;
    whatsapp?: string;
    fotoUrl?: string;
    campanhaId?: string;
  }) => DoacaoItem;
  receberDoacao: (codigo: string) => { ok: boolean; msg: string; item?: DoacaoItem };
  validarDoacao: (id: string, aprovar: boolean, pontos?: number, motivo?: string) => void;
  criarCampanha: (dados: {
    nome: string;
    organizador: string;
    local: string;
    descricao: string;
    itensPrioritarios: string[];
    periodo: string;
    meta: number;
  }) => void;
  doarParaCampanha: (campanhaId: string, quantidade: number, descricaoItens: string, tamanho: string) => DoacaoItem | null;
  resgatarItemLoja: (id: string) => { ok: boolean; msg: string; item?: LojaItem };
}

const DEFAULT_USER: UserProfile = {
  nome: "Beatriz Melo",
  email: "beatriz@fatec.sp.gov.br",
  documento: "123.456.789-00",
  endereco: "Rua das Flores, 120 - Centro, Itapetininga/SP",
  tipo: "pf",
  isAdmin: false,
  pontoColeta: false,
  pontos: 450,
  pecasDoadas: 12,
  senha: "123456",
  isLoggedIn: false,
};

const DEFAULT_DOACOES: DoacaoItem[] = [
  {
    id: "1",
    codigo: "REV-8841",
    titulo: "Lote de Inverno",
    descricao: "3 Casacos, 2 Calças em ótimo estado",
    quantidade: 5,
    tamanho: "M / G",
    modalidade: "Doação",
    pontoDestino: "ONG Mãos Dadas",
    doador: "Beatriz Melo",
    whatsapp: "15999990000",
    dataCriacao: "12 Out 2026",
    status: "Validado pela ONG",
    pontosGerados: 150,
  },
  {
    id: "2",
    codigo: "REV-9823",
    titulo: "Camisetas Básicas Algodão",
    descricao: "5 peças de algodão lavadas e higienizadas",
    quantidade: 5,
    tamanho: "M",
    modalidade: "Doação",
    pontoDestino: "Faculdade de Tecnologia (FATEC)",
    doador: "Beatriz Melo",
    whatsapp: "15999990000",
    dataCriacao: "Hoje",
    status: "Aguardando entrega",
    pontosGerados: 150,
  },
  {
    id: "3",
    codigo: "REV-9021",
    titulo: "Blusas de Frio Tricô",
    descricao: "5 blusas de frio higienizadas sem avarias",
    quantidade: 5,
    tamanho: "G",
    modalidade: "Doação",
    pontoDestino: "Fundo Social de Solidariedade",
    doador: "João Silva",
    whatsapp: "15988881111",
    dataCriacao: "Ontem",
    status: "Recebido no ponto",
    pontosGerados: 150,
  },
  {
    id: "4",
    codigo: "REV-9022",
    titulo: "Calçados Casuais",
    descricao: "3 pares de tênis casuais em bom estado",
    quantidade: 3,
    tamanho: "38 / 40",
    modalidade: "Troca",
    pontoDestino: "ONG Mãos Dadas",
    doador: "Maria Oliveira",
    whatsapp: "15977772222",
    dataCriacao: "Há 2 horas",
    status: "Recebido no ponto",
    pontosGerados: 90,
  },
];

const DEFAULT_CAMPANHAS: CampanhaItem[] = [
  {
    id: "c1",
    nome: "Agasalho Solidário 2026",
    organizador: "Fundo Social de Solidariedade",
    local: "Praça dos Três Poderes, Centro · Itapetininga/SP",
    descricao: "Arrecadação emergencial de agasalhos, cobertores e meias para famílias em vulnerabilidade durante o período de frentes frias.",
    itensPrioritarios: ["Casacos de frio", "Cobertores", "Meias adultas e infantis", "Moletom"],
    periodo: "01 Jun – 30 Out 2026",
    arrecadado: 1420,
    meta: 2000,
    familiasAtendidas: 310,
    status: "Ativa",
  },
  {
    id: "c2",
    nome: "Volta às Aulas Circular",
    organizador: "ONG Mãos Dadas & FATEC",
    local: "Vila Rio Branco · Itapetininga/SP",
    descricao: "Reaproveitamento de uniformes escolares, mochilas, agasalhos juvenis e calçados infantis para crianças da rede pública.",
    itensPrioritarios: ["Camisetas de uniforme", "Mochilas", "Tênis infantil (28 ao 36)", "Agasalhos escolares"],
    periodo: "15 Ago – 30 Nov 2026",
    arrecadado: 480,
    meta: 600,
    familiasAtendidas: 145,
    status: "Ativa",
  },
  {
    id: "c3",
    nome: "Moda Consciente no Campus",
    organizador: "FATEC Itapetininga",
    local: "Hall Principal · FATEC Itapetininga",
    descricao: "Mutirão universitário de troca e doação de peças casuais, jeans e livros para incentivar a economia circular entre estudantes.",
    itensPrioritarios: ["Calças Jeans", "Camisas e Camisetas", "Jaquetas", "Acessórios"],
    periodo: "01 Out – 15 Dez 2026",
    arrecadado: 315,
    meta: 500,
    familiasAtendidas: 90,
    status: "Ativa",
  },
];

const DEFAULT_LOJA: LojaItem[] = [
  {
    id: "l1",
    nome: "Camisa Social Upcycling",
    ong: "ONG Costura Viva",
    enderecoRetirada: "Rua Campos Salles, 410 - Centro, Itapetininga",
    descricao: "Camisa 100% algodão reconstruída artesanalmente por costureiras parceiras a partir de tecidos doados.",
    categoria: "camisa",
    tamanho: "Tam. M",
    pontos: 120,
    corFundo: "#DCE5CF",
    corPeca: "#4A6B53",
  },
  {
    id: "l2",
    nome: "Jaqueta Jeans Customizada",
    ong: "Instituto Mãos Dadas",
    enderecoRetirada: "Av. Peixoto Gomide, 890 - Vila Rio Branco",
    descricao: "Jaqueta jeans clássica higienizada e bordada à mão com temática botânica sustentável.",
    categoria: "jaqueta",
    tamanho: "Tam. G",
    pontos: 180,
    corFundo: "#D9E1E6",
    corPeca: "#3B5978",
  },
  {
    id: "l3",
    nome: "Ecobag Algodão Reciclado",
    ong: "Projeto ReVeste FATEC",
    enderecoRetirada: "FATEC Itapetininga - Bloco A",
    descricao: "Bolsa ecológica resistente feita com retalhos de lona e sarja reaproveitados das oficinas têxteis.",
    categoria: "ecobag",
    tamanho: "Tam. Único",
    pontos: 80,
    corFundo: "#EFE3CC",
    corPeca: "#B8613F",
  },
  {
    id: "l4",
    nome: "Suéter Tricô Sustentável",
    ong: "Fundo Social de Solidariedade",
    enderecoRetirada: "Centro Cultural - Praça Matriz, Itapetininga",
    descricao: "Suéter em tricô macio revisado na triagem, perfeito para meia-estação e dias frios.",
    categoria: "sueter",
    tamanho: "Tam. P",
    pontos: 150,
    corFundo: "#F1D6C6",
    corPeca: "#9C5136",
  },
  {
    id: "l5",
    nome: "Calça Sarja Verde-Oliva",
    ong: "ONG Costura Viva",
    enderecoRetirada: "Rua Campos Salles, 410 - Centro, Itapetininga",
    descricao: "Calça reta em sarja de alta durabilidade, tingida com pigmentos naturais.",
    categoria: "calca",
    tamanho: "Tam. 40",
    pontos: 140,
    corFundo: "#DCE5CF",
    corPeca: "#556B2F",
  },
  {
    id: "l6",
    nome: "Cachecol Artesanal de Lã",
    ong: "Instituto Mãos Dadas",
    enderecoRetirada: "Av. Peixoto Gomide, 890 - Vila Rio Branco",
    descricao: "Cachecol tecido manualmente com fios reaproveitados por voluntárias da comunidade.",
    categoria: "cachecol",
    tamanho: "Tam. Único",
    pontos: 90,
    corFundo: "#EFE3CC",
    corPeca: "#8B5A2B",
  },
];

const DEFAULT_MOVIMENTACOES: MovimentacaoItem[] = [
  {
    id: "m1",
    titulo: "Doação Validada (REV-8841)",
    subtitulo: "Lote de Inverno • Ponto: ONG Mãos Dadas",
    pontosTexto: "+ 150 pts",
    tipo: "credito",
  },
  {
    id: "m2",
    titulo: "Resgate na Loja Solidária",
    subtitulo: "Casaco de Inverno (Tamanho M)",
    pontosTexto: "- 120 pts",
    tipo: "debito",
  },
  {
    id: "m3",
    titulo: "Doação Validada (REV-8104)",
    subtitulo: "Ponto de coleta: Faculdade de Tecnologia (FATEC)",
    pontosTexto: "+ 90 pts",
    tipo: "credito",
  },
];

const INITIAL_REGISTERED_USERS: UserProfile[] = [
  {
    nome: "Beatriz Melo",
    email: "beatriz@fatec.sp.gov.br",
    documento: "123.456.789-00",
    endereco: "Rua das Flores, 120 - Centro, Itapetininga/SP",
    tipo: "pf",
    isAdmin: false,
    pontoColeta: false,
    pontos: 450,
    pecasDoadas: 12,
    senha: "123456",
  },
  {
    nome: "Administrador Geral",
    email: "admin@reveste.com.br",
    documento: "00.000.000/0001-99",
    endereco: "Central Administrativa ReVeste · FATEC",
    tipo: "admin",
    isAdmin: true,
    pontoColeta: true,
    pontos: 9999,
    pecasDoadas: 520,
    senha: "admin123",
  },
  {
    nome: "Faculdade de Tecnologia (FATEC)",
    email: "fatec@fatec.sp.gov.br",
    documento: "43.123.456/0001-88",
    endereco: "Av. Dr. Lobo, 512 - Centro, Itapetininga/SP",
    tipo: "pj",
    isAdmin: false,
    pontoColeta: true,
    pontos: 1500,
    pecasDoadas: 85,
    senha: "fatec123",
  },
];

const EMPTY_USER: UserProfile = {
  nome: "",
  email: "",
  documento: "",
  endereco: "",
  tipo: "pf",
  isAdmin: false,
  pontoColeta: false,
  pontos: 0,
  pecasDoadas: 0,
  isLoggedIn: false,
};

const RevesteContext = createContext<RevesteContextType | null>(null);

const STORAGE_KEY = "reveste_app_state_v3";
const USERS_STORAGE_KEY = "reveste_registered_users_v2";

export function RevesteProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile>(DEFAULT_USER);
  const [registeredUsers, setRegisteredUsers] = useState<UserProfile[]>(INITIAL_REGISTERED_USERS);
  const [doacoes, setDoacoes] = useState<DoacaoItem[]>(DEFAULT_DOACOES);
  const [campanhas, setCampanhas] = useState<CampanhaItem[]>(DEFAULT_CAMPANHAS);
  const [itensLoja, setItensLoja] = useState<LojaItem[]>(DEFAULT_LOJA);
  const [movimentacoes, setMovimentacoes] = useState<MovimentacaoItem[]>(DEFAULT_MOVIMENTACOES);
  const [hydrated, setHydrated] = useState(false);
  const [isJavaApiOnline, setIsJavaApiOnline] = useState(false);

  const recarregarDoacoesJava = useCallback(async () => {
    try {
      const online = await checkJavaApiHealth();
      setIsJavaApiOnline(online);
      if (online) {
        // 1. Carrega doações cadastradas no Java Spring Boot
        const itensJava = await listarItensJava();
        if (itensJava && itensJava.length > 0) {
          const mapped: DoacaoItem[] = itensJava.map((item) => ({
            id: String(item.id),
            codigo: item.codigo || `REV-${item.id}`,
            titulo: item.titulo,
            descricao: item.descricao,
            quantidade: item.quantidade,
            tamanho: item.tamanho,
            modalidade: (item.modalidade as "Doação" | "Troca" | "Venda") || "Doação",
            preco: item.preco || undefined,
            pontoDestino: item.pontoColeta,
            doador: item.doador,
            whatsapp: item.whatsapp || "15999990000",
            dataCriacao: new Date(item.dataCadastro).toLocaleDateString("pt-BR"),
            status: (item.status as DoacaoItem["status"]) || "Aguardando entrega",
            pontosGerados: item.pontosSustentaveis || item.quantidade * 30,
            fotoUrl: item.fotoUrl,
          }));
          setDoacoes(mapped);
        }

        // 2. Carrega campanhas cadastradas no Java Spring Boot
        try {
          const campanhasJava = await listarCampanhasJava();
          if (campanhasJava && campanhasJava.length > 0) {
            const mappedCamps: CampanhaItem[] = campanhasJava.map((camp) => ({
              id: String(camp.id),
              nome: camp.nome,
              organizador: camp.organizador,
              local: camp.local,
              descricao: camp.descricao,
              itensPrioritarios: camp.itensPrioritarios || [],
              periodo: camp.periodo,
              arrecadado: camp.arrecadado,
              meta: camp.meta,
              familiasAtendidas: camp.familiasAtendidas,
              status: camp.status === "Encerrada" ? "Encerrada" : "Ativa",
            }));
            setCampanhas(mappedCamps);
          }
        } catch {
          // Mantém campanhas padrão
        }

        // 3. Valida token JWT salvo no navegador para restaurar sessão com segurança
        const tokenSalvo = getStoredToken();
        if (tokenSalvo) {
          try {
            const userValidado = await validarTokenApi(tokenSalvo);
            if (userValidado) {
              setUser({
                id: String(userValidado.id),
                nome: userValidado.nome,
                email: userValidado.email,
                documento: userValidado.documento || "",
                endereco: userValidado.endereco || "",
                tipo: userValidado.tipo,
                isAdmin: userValidado.isAdmin,
                pontoColeta: userValidado.pontoColeta,
                pontos: userValidado.pontos,
                pecasDoadas: userValidado.pecasDoadas,
                isLoggedIn: true,
              });
            }
          } catch {
            setStoredToken(null);
          }
        }
      }
    } catch {
      // Fallback silencioso para dados locais
    }
  }, []);

  useEffect(() => {
    recarregarDoacoesJava();
  }, [recarregarDoacoesJava]);

  useEffect(() => {
    try {
      const rawUsers = localStorage.getItem(USERS_STORAGE_KEY);
      if (rawUsers) {
        setRegisteredUsers(JSON.parse(rawUsers));
      }

      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.user) setUser(parsed.user);
        if (parsed.doacoes) setDoacoes(parsed.doacoes);
        if (parsed.campanhas) setCampanhas(parsed.campanhas);
        if (parsed.itensLoja) setItensLoja(parsed.itensLoja);
        if (parsed.movimentacoes) setMovimentacoes(parsed.movimentacoes);
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(registeredUsers));
    } catch {}
  }, [registeredUsers, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ user, doacoes, campanhas, itensLoja, movimentacoes })
      );
    } catch {
      // ignore quota errors
    }
  }, [user, doacoes, campanhas, itensLoja, movimentacoes, hydrated]);

  const login = async (email: string, senha?: string): Promise<{ success: boolean; message?: string }> => {
    const emailClean = (email || "").toLowerCase().trim();
    if (!emailClean) {
      return { success: false, message: "Por favor, digite seu e-mail." };
    }
    if (!senha) {
      return { success: false, message: "Por favor, digite sua senha." };
    }

    // 1. Tenta autenticação real no banco de dados Java Spring Boot
    if (isJavaApiOnline) {
      try {
        const usuarioDb = await loginUsuarioApi(emailClean, senha);
        const perfil: UserProfile = {
          id: String(usuarioDb.id),
          nome: usuarioDb.nome,
          email: usuarioDb.email,
          documento: usuarioDb.documento || "",
          endereco: usuarioDb.endereco || "",
          tipo: usuarioDb.tipo,
          isAdmin: usuarioDb.isAdmin,
          pontoColeta: usuarioDb.pontoColeta,
          pontos: usuarioDb.pontos,
          pecasDoadas: usuarioDb.pecasDoadas,
          senha,
          isLoggedIn: true,
        };
        setUser(perfil);
        return { success: true };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "E-mail ou senha incorretos.";
        return { success: false, message: msg };
      }
    }

    // 2. Fallback local caso o back-end Java esteja temporariamente desligado
    const isAdm =
      emailClean.includes("admin") ||
      emailClean.endsWith("@reveste.com.br");

    if (isAdm) {
      if (senha !== "admin123" && senha !== "123456") {
        return { success: false, message: "Senha incorreta para a conta de Administrador." };
      }
      loginAsAdmin();
      return { success: true };
    }

    if (emailClean.includes("fatec") && !emailClean.includes("beatriz")) {
      if (senha !== "fatec123" && senha !== "123456") {
        return { success: false, message: "Senha incorreta para a conta da FATEC." };
      }
      loginAsFatec();
      return { success: true };
    }

    // Busca nas contas cadastradas
    const existing = registeredUsers.find(
      (u) => u.email.toLowerCase().trim() === emailClean
    );

    if (existing) {
      const senhaCorreta = existing.senha || "123456";
      if (senha !== senhaCorreta) {
        return { success: false, message: "Senha incorreta. Por favor, tente novamente." };
      }
      setUser({
        ...existing,
        isLoggedIn: true,
      });
      return { success: true };
    }

    if (emailClean === "beatriz@fatec.sp.gov.br") {
      if (senha !== "123456" && senha !== "beatriz123") {
        return { success: false, message: "Senha incorreta para a conta da Beatriz." };
      }
      const beatriz = {
        ...DEFAULT_USER,
        senha: "123456",
        isLoggedIn: true,
      };
      setRegisteredUsers((prev) => [...prev.filter(u => u.email.toLowerCase() !== emailClean), beatriz]);
      setUser(beatriz);
      return { success: true };
    }

    // Conta não encontrada: NÃO cadastra pelo login!
    return {
      success: false,
      message: "E-mail não encontrado. Por favor, crie uma conta antes de entrar.",
    };
  };

  const loginAsAdmin = () => {
    const adminUser: UserProfile = {
      nome: "Administrador Geral",
      email: "admin@reveste.com.br",
      documento: "00.000.000/0001-99",
      endereco: "Central Administrativa ReVeste · FATEC",
      tipo: "admin",
      isAdmin: true,
      pontoColeta: true,
      pontos: 9999,
      pecasDoadas: 520,
      isLoggedIn: true,
    };
    setUser(adminUser);
  };

  const loginAsFatec = () => {
    const fatecUser: UserProfile = {
      nome: "Faculdade de Tecnologia (FATEC)",
      email: "fatec@fatec.sp.gov.br",
      documento: "43.123.456/0001-88",
      endereco: "Av. Dr. Lobo, 512 - Centro, Itapetininga/SP",
      tipo: "pj",
      isAdmin: false,
      pontoColeta: true,
      pontos: 1500,
      pecasDoadas: 85,
      isLoggedIn: true,
    };
    setUser(fatecUser);
  };

  const resetAllData = () => {
    setDoacoes(DEFAULT_DOACOES);
    setCampanhas(DEFAULT_CAMPANHAS);
    setItensLoja(DEFAULT_LOJA);
    setMovimentacoes(DEFAULT_MOVIMENTACOES);
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(USERS_STORAGE_KEY);
    } catch {}
  };

  const alterarStatusDoacaoAdmin = (id: string, novoStatus: DoacaoItem["status"]) => {
    atualizarDoacao(id, { status: novoStatus });
  };

  const atualizarDoacao = async (id: string, dados: Partial<DoacaoItem>) => {
    setDoacoes((prev) =>
      prev.map((d) => (d.id === id ? { ...d, ...dados } : d))
    );

    const numId = Number(id);
    if (!isNaN(numId) && isJavaApiOnline) {
      try {
        const itemAtual = doacoes.find((d) => d.id === id);
        if (itemAtual) {
          const payload = {
            codigo: dados.codigo || itemAtual.codigo,
            titulo: dados.titulo || itemAtual.titulo,
            descricao: dados.descricao || itemAtual.descricao,
            tamanho: dados.tamanho || itemAtual.tamanho,
            quantidade: dados.quantidade || itemAtual.quantidade,
            modalidade: (dados.modalidade || itemAtual.modalidade) as any,
            preco: dados.preco !== undefined ? dados.preco : itemAtual.preco || null,
            pontoColeta: dados.pontoDestino || itemAtual.pontoDestino,
            doador: dados.doador || itemAtual.doador,
            whatsapp: dados.whatsapp || itemAtual.whatsapp,
            fotoUrl: dados.fotoUrl || itemAtual.fotoUrl,
            status: dados.status || itemAtual.status,
          };
          await atualizarItemJava(numId, payload);
        }
      } catch (err) {
        console.warn("Erro ao atualizar item na API Java:", err);
      }
    }
  };

  const deletarDoacao = async (id: string) => {
    setDoacoes((prev) => prev.filter((d) => d.id !== id));

    const numId = Number(id);
    if (!isNaN(numId) && isJavaApiOnline) {
      try {
        await deletarItemJava(numId);
      } catch (err) {
        console.warn("Erro ao deletar item na API Java:", err);
      }
    }
  };

  const excluirCampanhaAdmin = (id: string) => {
    setCampanhas((prev) => prev.filter((c) => c.id !== id));
  };

  const register = async (dados: Partial<UserProfile> & { senha?: string }): Promise<{ success: boolean; message?: string }> => {
    const emailClean = (dados.email || "").toLowerCase().trim();
    if (!emailClean) {
      return { success: false, message: "Por favor, informe um e-mail válido." };
    }
    if (!dados.senha) {
      return { success: false, message: "Por favor, informe uma senha." };
    }

    // 1. Persiste no banco de dados Java Spring Boot se estiver online
    if (isJavaApiOnline) {
      try {
        const criadoDb = await cadastrarUsuarioApi({
          nome: dados.nome || "Novo Usuário",
          email: emailClean,
          senha: dados.senha,
          documento: dados.documento,
          endereco: dados.endereco,
          tipo: dados.tipo || "pf",
          pontoColeta: !!dados.pontoColeta,
        });

        const novoUsuario: UserProfile = {
          id: String(criadoDb.id),
          nome: criadoDb.nome,
          email: criadoDb.email,
          documento: criadoDb.documento || "",
          endereco: criadoDb.endereco || "",
          tipo: criadoDb.tipo,
          isAdmin: criadoDb.isAdmin,
          pontoColeta: criadoDb.pontoColeta,
          pontos: criadoDb.pontos,
          pecasDoadas: criadoDb.pecasDoadas,
          senha: dados.senha,
          isLoggedIn: true,
        };

        setRegisteredUsers((prev) => [...prev, novoUsuario]);
        setUser(novoUsuario);
        return { success: true };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Erro ao cadastrar usuário no banco de dados.";
        return { success: false, message: msg };
      }
    }

    const jaExiste =
      registeredUsers.some((u) => u.email.toLowerCase().trim() === emailClean) ||
      emailClean === "beatriz@fatec.sp.gov.br" ||
      emailClean === "admin@reveste.com.br";

    if (jaExiste) {
      return {
        success: false,
        message: "Este e-mail já está cadastrado no sistema. Por favor, faça login.",
      };
    }

    const novoUsuario: UserProfile = {
      nome: dados.nome || "Novo Usuário",
      email: emailClean,
      documento: dados.documento || "",
      endereco: dados.endereco || "",
      tipo: dados.tipo || "pf",
      isAdmin: false,
      pontoColeta: !!dados.pontoColeta,
      pontos: dados.tipo === "pj" ? 100 : 50,
      pecasDoadas: 0,
      senha: dados.senha || "123456",
      isLoggedIn: true,
    };

    setRegisteredUsers((prev) => [...prev, novoUsuario]);
    setUser(novoUsuario);
    return { success: true };
  };

  const logout = () => {
    setStoredToken(null);
    setUser({
      ...EMPTY_USER,
      isLoggedIn: false,
    });
  };

  const updateProfile = (dados: Partial<UserProfile>) => {
    setUser((prev) => {
      const isAdm =
        dados.tipo === "admin"
          ? true
          : dados.isAdmin !== undefined
          ? dados.isAdmin
          : dados.tipo
          ? false
          : prev.isAdmin;
      const updated = {
        ...prev,
        ...dados,
        isAdmin: isAdm,
      };
      setRegisteredUsers((users) =>
        users.map((u) =>
          u.email.toLowerCase().trim() === updated.email.toLowerCase().trim()
            ? updated
            : u
        )
      );
      return updated;
    });
  };

  const criarDoacao: RevesteContextType["criarDoacao"] = (dados) => {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const codigo = `REV-${randomNum}`;
    const pontosGerados = Math.max(1, dados.quantidade) * 30;
    const nova: DoacaoItem = {
      id: String(Date.now()),
      codigo,
      titulo: dados.titulo,
      descricao: dados.descricao,
      quantidade: dados.quantidade,
      tamanho: dados.tamanho,
      modalidade: dados.modalidade,
      preco: dados.preco,
      pontoDestino: dados.pontoDestino,
      doador: user.nome || "Beatriz Melo",
      doadorEmail: user.email || "beatriz@fatec.sp.gov.br",
      whatsapp: dados.whatsapp || "15999990000",
      dataCriacao: "Agora mesmo",
      status: "Aguardando entrega",
      pontosGerados,
      fotoUrl: dados.fotoUrl,
      campanhaId: dados.campanhaId,
    };
    setDoacoes((prev) => [nova, ...prev]);

    // Sincroniza POST com a API Java Spring Boot
    if (isJavaApiOnline) {
      criarItemJava({
        codigo,
        titulo: dados.titulo,
        descricao: dados.descricao,
        categoria: "Camisas",
        tamanho: dados.tamanho,
        quantidade: dados.quantidade,
        modalidade: dados.modalidade,
        preco: dados.preco || null,
        pontoColeta: dados.pontoDestino,
        doador: user.nome,
        whatsapp: dados.whatsapp || "15999990000",
        fotoUrl: dados.fotoUrl,
        status: "Aguardando entrega",
      })
        .then((criado) => {
          setDoacoes((prev) =>
            prev.map((d) => (d.codigo === codigo ? { ...d, id: String(criado.id) } : d))
          );
        })
        .catch((err) => console.warn("API Java offline ou falha no POST:", err));
    }

    return nova;
  };

  const receberDoacao: RevesteContextType["receberDoacao"] = (codigoInput) => {
    const clean = codigoInput.trim().toUpperCase();
    if (!clean) {
      return { ok: false, msg: "Digite um código válido (ex: REV-9823)." };
    }
    const found = doacoes.find((d) => d.codigo.toUpperCase() === clean);
    if (!found) {
      const novoRecebido: DoacaoItem = {
        id: String(Date.now()),
        codigo: clean.startsWith("REV-") ? clean : `REV-${clean}`,
        titulo: `Sacola avulsa (${clean})`,
        descricao: "4 peças diversas entregues no ponto de coleta",
        quantidade: 4,
        tamanho: "M / G",
        modalidade: "Doação",
        pontoDestino: "Faculdade de Tecnologia (FATEC)",
        doador: "Doador Presencial",
        dataCriacao: "Agora mesmo",
        status: "Recebido no ponto",
        pontosGerados: 120,
      };
      setDoacoes((prev) => [novoRecebido, ...prev]);
      return {
        ok: true,
        msg: `Recebimento do pacote ${novoRecebido.codigo} registrado! Enviado para a fila de Validação.`,
        item: novoRecebido,
      };
    }

    if (found.status === "Validado pela ONG") {
      return { ok: false, msg: `O lote ${found.codigo} já foi validado anteriormente.` };
    }

    const atualizado: DoacaoItem = { ...found, status: "Recebido no ponto" };
    atualizarDoacao(found.id, { status: "Recebido no ponto" });
    return {
      ok: true,
      msg: `Lote ${found.codigo} (${found.titulo}) recebido com sucesso! Agora ele está disponível em "Validar Peças".`,
      item: atualizado,
    };
  };

  const validarDoacao: RevesteContextType["validarDoacao"] = (id, aprovar, pontosCustom, motivo) => {
    const alvo = doacoes.find((d) => d.id === id);
    if (!alvo) return;

    const pts = pontosCustom ?? alvo.pontosGerados;

    atualizarDoacao(id, {
      status: aprovar ? "Validado pela ONG" : "Reprovado",
      pontosGerados: aprovar ? pts : 0,
      motivoReprovacao: aprovar ? undefined : motivo || "Peças fora dos critérios de higienização/uso.",
    });

    if (aprovar) {
      const targetEmail = (alvo.doadorEmail || "").toLowerCase().trim();
      const targetNome = (alvo.doador || "").toLowerCase().trim();

      // 1. Atualiza a pontuação do doador na base de usuários cadastrados
      setRegisteredUsers((prevUsers) => {
        let matched = false;
        const updated = prevUsers.map((u) => {
          const matchEmail = targetEmail && u.email.toLowerCase().trim() === targetEmail;
          const matchNome = targetNome && u.nome.toLowerCase().trim() === targetNome;
          if (matchEmail || matchNome) {
            matched = true;
            return {
              ...u,
              pontos: u.pontos + pts,
              pecasDoadas: u.pecasDoadas + alvo.quantidade,
            };
          }
          return u;
        });

        // Caso seja a Beatriz e não esteja ainda no array dinâmico
        if (!matched && (targetEmail === "beatriz@fatec.sp.gov.br" || targetNome.includes("beatriz"))) {
          return [
            ...updated,
            {
              ...DEFAULT_USER,
              pontos: DEFAULT_USER.pontos + pts,
              pecasDoadas: DEFAULT_USER.pecasDoadas + alvo.quantidade,
            },
          ];
        }

        return updated;
      });

      // 2. Se o usuário atualmente logado for o próprio doador, atualiza o estado em tempo real
      setUser((currUser) => {
        const matchCurrEmail = targetEmail && currUser.email.toLowerCase().trim() === targetEmail;
        const matchCurrNome = targetNome && currUser.nome.toLowerCase().trim() === targetNome;
        if (matchCurrEmail || matchCurrNome) {
          return {
            ...currUser,
            pontos: currUser.pontos + pts,
            pecasDoadas: currUser.pecasDoadas + alvo.quantidade,
          };
        }
        return currUser;
      });

      // 3. Registra a movimentação de crédito
      setMovimentacoes((prev) => [
        {
          id: String(Date.now()),
          titulo: `Doação Validada (${alvo.codigo})`,
          subtitulo: `${alvo.titulo} • Ponto: ${alvo.pontoDestino}`,
          pontosTexto: `+ ${pts} pts`,
          tipo: "credito",
        },
        ...prev,
      ]);
    }
  };

  const criarCampanha: RevesteContextType["criarCampanha"] = (dados) => {
    const nova: CampanhaItem = {
      id: String(Date.now()),
      nome: dados.nome,
      organizador: dados.organizador || "Instituição Parceira",
      local: dados.local || "Itapetininga/SP",
      descricao: dados.descricao,
      itensPrioritarios: dados.itensPrioritarios.length ? dados.itensPrioritarios : ["Roupas em bom estado", "Agasalhos"],
      periodo: dados.periodo,
      meta: dados.meta,
      arrecadado: 0,
      familiasAtendidas: 0,
      status: "Ativa",
    };
    setCampanhas((prev) => [nova, ...prev]);

    // Sincroniza com a API Java Spring Boot
    if (isJavaApiOnline) {
      criarCampanhaJava({
        nome: dados.nome,
        organizador: dados.organizador || "Instituição Parceira",
        local: dados.local || "Itapetininga/SP",
        descricao: dados.descricao,
        itensPrioritarios: dados.itensPrioritarios.join(", "),
        periodo: dados.periodo,
        meta: dados.meta,
        status: "Ativa",
      })
        .then((criada) => {
          setCampanhas((prev) =>
            prev.map((c) => (c.nome === dados.nome ? { ...c, id: String(criada.id) } : c))
          );
        })
        .catch((err) => console.warn("Erro ao salvar campanha na API Java:", err));
    }
  };

  const doarParaCampanha: RevesteContextType["doarParaCampanha"] = (campanhaId, quantidade, descricaoItens, tamanho) => {
    const camp = campanhas.find((c) => c.id === campanhaId);
    if (!camp) return null;

    const qtd = Math.max(1, Number(quantidade) || 1);
    const novaDoacao = criarDoacao({
      titulo: `Campanha: ${camp.nome}`,
      descricao: descricaoItens || `Doação direcionada para ${camp.nome}`,
      quantidade: qtd,
      tamanho: tamanho || "M",
      modalidade: "Doação",
      pontoDestino: camp.organizador,
      campanhaId: camp.id,
    });

    setCampanhas((prev) =>
      prev.map((c) =>
        c.id === campanhaId
          ? {
              ...c,
              arrecadado: c.arrecadado + qtd,
              familiasAtendidas: c.familiasAtendidas + Math.max(1, Math.floor(qtd / 3)),
            }
          : c
      )
    );

    return novaDoacao;
  };

  const resgatarItemLoja: RevesteContextType["resgatarItemLoja"] = (id) => {
    const item = itensLoja.find((i) => i.id === id);
    if (!item) return { ok: false, msg: "Item não encontrado." };
    if (item.resgatado) return { ok: false, msg: "Você já resgatou esta peça!", item };
    if (user.pontos < item.pontos) {
      return {
        ok: false,
        msg: `Saldo insuficiente! Você possui ${user.pontos} pts e esta peça requer ${item.pontos} pts.`,
      };
    }

    const voucherCodigo = `VCH-${Math.floor(1000 + Math.random() * 9000)}`;
    const itemAtualizado: LojaItem = { ...item, resgatado: true, voucherCodigo };

    setUser((prev) => ({
      ...prev,
      pontos: prev.pontos - item.pontos,
    }));

    setItensLoja((prev) =>
      prev.map((i) => (i.id === id ? itemAtualizado : i))
    );

    setMovimentacoes((prev) => [
      {
        id: String(Date.now()),
        titulo: `Resgate Loja Solidária (${voucherCodigo})`,
        subtitulo: `${item.nome} (${item.tamanho}) • ${item.ong}`,
        pontosTexto: `- ${item.pontos} pts`,
        tipo: "debito",
      },
      ...prev,
    ]);

    return {
      ok: true,
      msg: `Resgate confirmado! Cupom ${voucherCodigo} gerado para retirada em ${item.ong}.`,
      item: itemAtualizado,
    };
  };

  return (
    <RevesteContext.Provider
      value={{
        user,
        isLoggedIn: !!user.isLoggedIn,
        hydrated,
        doacoes,
        campanhas,
        itensLoja,
        movimentacoes,
        isJavaApiOnline,
        recarregarDoacoesJava,
        atualizarDoacao,
        deletarDoacao,
        login,
        loginAsAdmin,
        loginAsFatec,
        logout,
        resetAllData,
        alterarStatusDoacaoAdmin,
        excluirCampanhaAdmin,
        register,
        updateProfile,
        criarDoacao,
        receberDoacao,
        validarDoacao,
        criarCampanha,
        doarParaCampanha,
        resgatarItemLoja,
      }}
    >
      {children}
    </RevesteContext.Provider>
  );
}

export function useReveste() {
  const ctx = useContext(RevesteContext);
  if (!ctx) {
    throw new Error("useReveste deve ser usado dentro de RevesteProvider");
  }
  return ctx;
}
