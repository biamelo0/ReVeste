# 🌿 ReVeste — Manual de Referência e Documentação Completa da API RESTful

```
========================================================================================
Projeto:          ReVeste — Moda Circular & Gestão Sustentável de Doações
Instituição:      Faculdade de Tecnologia de Itapetininga (FATEC)
Cursos:           Engenharia de Software & Programação Orientada a Objetos (POO)
Versão da API:    1.0.0
Padrão:           RESTful (HTTP/1.1 e HTTP/2, RFC 7231 / RFC 7519)
OpenAPI Spec:     openapi.yaml (OpenAPI 3.0.3)
Postman Col.:     reveste-api.postman_collection.json (v2.1.0)
Swagger UI:       http://localhost:8080/swagger-ui.html
OpenAPI JSON:     http://localhost:8080/v3/api-docs
Base URL Java:    http://localhost:8080
Base URL BFF:     http://localhost:3000
========================================================================================
```

---

## 📑 Índice Geral

1. [Visão Geral e Arquitetura do Sistema](#1-visão-geral-e-arquitetura-do-sistema)
2. [Padrões Globais da API](#2-padrões-globais-da-api)
   - 2.1 [Protocolos, Formato e Codificação](#21-protocolos-formato-e-codificação)
   - 2.2 [Convenção de Nomenclatura](#22-convenção-de-nomenclatura)
   - 2.3 [CORS (Cross-Origin Resource Sharing)](#23-cors-cross-origin-resource-sharing)
   - 2.4 [Tratamento Padronizado de Exceções (GlobalExceptionHandler)](#24-tratamento-padronizado-de-exceções-globalexceptionhandler)
3. [Segurança, Criptografia e Autenticação](#3-segurança-criptografia-e-autenticação)
   - 3.1 [Fluxo de Autenticação JWT (RFC 7519)](#31-fluxo-de-autenticação-jwt-rfc-7519)
   - 3.2 [Estrutura das Claims do Token](#32-estrutura-das-claims-do-token)
   - 3.3 [Criptografia de Senhas com BCrypt](#33-criptografia-de-senhas-com-bcrypt)
   - 3.4 [Diagrama de Sequência de Autenticação](#34-diagrama-de-sequência-de-autenticação)
4. [Regras de Negócio e Cálculos por Orientação a Objetos](#4-regras-de-negócio-e-cálculos-por-orientação-a-objetos)
   - 4.1 [Fórmula e Fatores de Gamificação Ecológica](#41-fórmula-e-fatores-de-gamificação-ecológica)
   - 4.2 [Rastreabilidade e Geração de Códigos REV-XXXX](#42-rastreabilidade-e-geração-de-códigos-rev-xxxx)
   - 4.3 [Controle de Perfis e Permissões de Acesso](#43-controle-de-perfis-e-permissões-de-acesso)
5. [Dicionário de Dados Exaustivo](#5-dicionário-de-dados-exaustivo)
   - 5.1 [Entidade / DTOs de Usuário](#51-entidade--dtos-de-usuário)
   - 5.2 [Entidade / DTOs de Itens de Doação](#52-entidade--dtos-de-itens-de-doação)
   - 5.3 [Entidade / DTOs de Campanhas Solidárias](#53-entidade--dtos-de-campanhas-solidárias)
   - 5.4 [Estrutura de Erro (ErrorResponse)](#54-estrutura-de-erro-errorresponse)
6. [Especificação Completa de Endpoints](#6-especificação-completa-de-endpoints)
   - [Módulo de Autenticação & Gestão de Sessão](#módulo-de-autenticação--gestão-de-sessão)
     - `POST /api/auth/cadastro`
     - `POST /api/auth/login`
     - `GET /api/auth/validar-token`
     - `GET /api/auth/me`
   - [Módulo de Gestão de Usuários](#módulo-de-gestão-de-usuários)
     - `GET /api/usuarios`
     - `GET /api/usuarios/{id}`
     - `PUT /api/usuarios/{id}/pontos`
   - [Módulo de Itens de Doação (Moda Circular)](#módulo-de-itens-de-doação-moda-circular)
     - `POST /api/itens`
     - `GET /api/itens`
     - `GET /api/itens/{id}`
     - `PUT /api/itens/{id}`
     - `DELETE /api/itens/{id}`
   - [Módulo de Campanhas Solidárias](#módulo-de-campanhas-solidárias)
     - `GET /api/campanhas`
     - `GET /api/campanhas/{id}`
     - `POST /api/campanhas`
     - `PUT /api/campanhas/{id}`
     - `DELETE /api/campanhas/{id}`
   - [Módulo BFF e Fallback Resiliente (Next.js)](#módulo-bff-e-fallback-resiliente-nextjs)
     - `GET /api/campanhas` & `POST /api/campanhas`
     - `GET /api/doacoes` & `POST /api/doacoes`
     - `GET /api/seed`
7. [Diagrama de Sequência de Doação e Resiliência BFF](#7-diagrama-de-sequência-de-doação-e-resiliência-bff)
8. [Guia de Importação no Postman e Swagger](#8-guia-de-importação-no-postman-e-swagger)

---

## 1. Visão Geral e Arquitetura do Sistema

O **ReVeste** é uma plataforma que integra sustentabilidade ambiental (ODS 1, 12 e 13 da ONU) e engenharia de software moderna. Sua arquitetura adota o padrão **BFF (Backend for Frontend)** combinado com **Microserviço RESTful** em Java e persistência resiliente.

```mermaid
graph TD
    User["Cliente Web / Mobile (Browser)"] -->|HTTP / JSON| NextBFF["Next.js 16 Web & BFF Gateway (Porta 3000)"]
    User -.->|Direct API Call com JWT| JavaAPI["Back-end Java Spring Boot 3.4 (Porta 8080)"]
    
    NextBFF -->|1. Chamada Primária HTTP REST| JavaAPI
    NextBFF -.->|2. Fallback quando Java estiver Offline| Prisma["Prisma ORM (PostgreSQL / Supabase)"]
    
    JavaAPI --> SpringSec["Spring Security & BCrypt"]
    JavaAPI --> JwtEngine["Motor Criptográfico JWT (RFC 7519 HMAC-SHA256)"]
    JavaAPI --> DomainLogic["Entidades de Domínio & POO (Cálculo de Pontos)"]
    DomainLogic --> H2DB[("Banco de Dados H2 / PostgreSQL")]
```

---

## 2. Padrões Globais da API

### 2.1 Protocolos, Formato e Codificação
- **Protocolo de Transporte:** HTTP/1.1 e HTTP/2 sobre TLS/HTTPS (ou HTTP local).
- **Formato de Carga:** `application/json` exclusivamente para envio e recepção de dados.
- **Codificação de Caracteres:** `UTF-8`.
- **Padrão Temporal (Datas e Horários):** ISO 8601 estendido (`YYYY-MM-DDTHH:mm:ss`), sem fuso horário fixado ou em UTC local.

### 2.2 Convenção de Nomenclatura
- **URIs e Endpoints:** Nomes no plural, minúsculos, separados por hífens (*kebab-case*), ex: `/api/itens`, `/api/validar-token`.
- **Propriedades JSON:** *camelCase*, ex: `pontoColeta`, `pontosSustentaveis`, `dataCadastro`.
- **Headers HTTP:** *Train-Case*, ex: `Authorization`, `Content-Type`.

### 2.3 CORS (Cross-Origin Resource Sharing)
O backend Java possui configuração global em `CorsConfig.java`:
- **Allowed Origins:** `*` (ou origens liberadas como `http://localhost:3000` e domínios Vercel).
- **Allowed Methods:** `GET`, `POST`, `PUT`, `DELETE`, `OPTIONS`, `PATCH`.
- **Allowed Headers:** `Authorization`, `Content-Type`, `X-Requested-With`, `Accept`, `Origin`.
- **Max Age:** 3600 segundos (cache de preflight request).

### 2.4 Tratamento Padronizado de Exceções (`GlobalExceptionHandler`)
Nenhuma exceção do Java é exposta com stack trace para o cliente. A classe `@RestControllerAdvice` intercepta os erros e mapeia para a estrutura uniforme `ErrorResponse`:

| Exceção Interceptada | Status HTTP Retornado | Motivo |
|:---|:---:|:---|
| `MethodArgumentNotValidException` | `400 Bad Request` | Falha nas anotações Bean Validation (`@NotBlank`, `@Size`, etc.). Popula o array `details`. |
| `IllegalArgumentException` | `400 Bad Request` | Violação de regra de negócio (ex: e-mail já cadastrado, senha errada). |
| `HttpMessageNotReadableException` | `400 Bad Request` | Payload JSON malformado ou tipo de dado divergente do schema. |
| `MethodArgumentTypeMismatchException` | `400 Bad Request` | Parâmetro de URL com tipo incompatível (ex: letra onde se esperava ID numérico). |
| `ResourceNotFoundException` | `404 Not Found` | Recurso solicitado não existe no banco pelo ID ou chave pesquisada. |
| `HttpRequestMethodNotSupportedException` | `405 Method Not Allowed` | Método HTTP não implementado para a rota informada. |
| `DataIntegrityViolationException` | `409 Conflict` | Conflito de chave única ou restrição de chave estrangeira violada. |
| `Exception` (Genérica) | `500 Internal Server Error` | Erro não previsto capturado com fallback defensivo. |

---

## 3. Segurança, Criptografia e Autenticação

### 3.1 Fluxo de Autenticação JWT (RFC 7519)
A autenticação não utiliza estado em sessão (stateless). Ao efetuar login ou cadastro, o servidor emite uma chave criptografada composta por três partes separadas por pontos (`Header.Payload.Signature`):

1. **Header:** `{"alg": "HS256", "typ": "JWT"}` convertido em Base64Url.
2. **Payload:** Reivindicações (claims) do usuário em Base64Url.
3. **Signature:** Assinatura digital gerada por `HmacSHA256(HeaderBase64 + "." + PayloadBase64, segredoServidor)`.

### 3.2 Estrutura das Claims do Token
| Claim | Nome Técnico | Tipo | Descrição | Exemplo |
|:---|:---|:---:|:---|:---|
| `sub` | Subject | String | E-mail do usuário autenticado | `"beatriz@fatec.sp.gov.br"` |
| `id` | Identifier | Long | ID numérico primário do banco | `1` |
| `nome` | Name | String | Nome completo | `"Beatriz Melo"` |
| `tipo` | Account Type | String | Tipo de conta (`pf`, `pj`, `admin`) | `"pf"` |
| `isAdmin` | Is Administrator | Boolean | Flag booleana de privilégios de moderação | `false` |
| `pontoColeta` | Collection Point | Boolean | Flag booleana de permissão de triagem física | `true` |
| `iat` | Issued At | Long | Timestamp Unix da emissão em segundos | `1732644000` |
| `exp` | Expiration | Long | Timestamp Unix de expiração (24 horas após `iat`) | `1732730400` |

### 3.3 Criptografia de Senhas com BCrypt
- As senhas cadastradas nunca são salvas em texto puro. O `PasswordEncoder` utiliza o algoritmo **BCrypt** com fator de custo (*work factor*) padrão 10, gerando um hash único de 60 caracteres (ex: `$2a$10$...`) mesmo para senhas idênticas.
- O sistema possui **Auto-Upgrade**: contas legadas cadastradas com senha plana são convertidas para BCrypt automaticamente no primeiro login bem-sucedido.

### 3.4 Diagrama de Sequência de Autenticação

```mermaid
sequenceDiagram
    autonumber
    actor User as Doador / Usuário
    participant Front as Front-end (Next.js)
    participant AuthCtrl as AuthController
    participant UserSvc as UsuarioService
    participant BCrypt as BCryptPasswordEncoder
    participant JwtSvc as JwtService
    participant DB as Banco de Dados H2/PostgreSQL

    User->>Front: Preenche e-mail e senha
    Front->>AuthCtrl: POST /api/auth/login {email, senha}
    AuthCtrl->>UserSvc: autenticar(dto)
    UserSvc->>DB: findByEmailIgnoreCase(email)
    DB-->>UserSvc: Registro de Usuario
    UserSvc->>BCrypt: matches(senhaInformada, senhaHashBanco)
    alt Senha Válida
        BCrypt-->>UserSvc: true
        UserSvc->>JwtSvc: gerarToken(usuario)
        JwtSvc-->>UserSvc: "eyJhbGciOiJIUzI1NiIsIn..."
        UserSvc-->>AuthCtrl: UsuarioResponseDTO (com Token)
        AuthCtrl-->>Front: HTTP 200 OK + Payload
        Front->>Front: Armazena token no LocalStorage ("reveste_auth_token")
        Front-->>User: Redireciona para Dashboard com sessão ativa
    else Senha Inválida
        BCrypt-->>UserSvc: false
        UserSvc-->>AuthCtrl: throws IllegalArgumentException("Senha incorreta")
        AuthCtrl-->>Front: HTTP 400 Bad Request + ErrorResponse
        Front-->>User: Exibe alerta visual de erro
    end
```

---

## 4. Regras de Negócio e Cálculos por Orientação a Objetos

### 4.1 Fórmula e Fatores de Gamificação Ecológica
A pontuação verde gerada por cada doação é calculada dentro do método de domínio `calcularPontosSustentaveis()` da entidade `ItemDoacao.java`:

$$\text{Pontos Sustentáveis} = \text{Fator Categoria} \times \text{Quantidade de Peças}$$

```java
public int calcularPontosSustentaveis() {
    int fatorCategoria = switch (this.categoria != null ? this.categoria.toLowerCase() : "") {
        case "jaquetas", "casacos", "agasalhos" -> 50;
        case "calças", "calcas"                 -> 40;
        case "calçados", "calcados"             -> 35;
        case "camisas", "camisetas"             -> 30;
        default                                 -> 25;
    };
    int qtd = (this.quantidade != null && this.quantidade > 0) ? this.quantidade : 1;
    return fatorCategoria * qtd;
}
```

### 4.2 Rastreabilidade e Geração de Códigos REV-XXXX
- Quando o usuário cadastra um item e não fornece um código prévio, o backend invoca um gerador randômico pseudo-único no formato `REV-XXXX` (onde XXXX é um número entre 1000 e 9999).
- Esse código é a chave de rastreamento usada para gerar etiquetas, conferência no ponto de coleta e acompanhamento de status:
  - `Aguardando entrega`: Item cadastrado na plataforma pelo doador.
  - `Recebido no ponto`: Ponto de coleta credenciado confirmou a entrega física.
  - `Validado pela ONG`: Triagem técnica aprovou a qualidade para redistribuição ou upcycling.
  - `Reprovado`: Peça com danos irrecuperáveis ou fora dos padrões sanitários.

### 4.3 Controle de Perfis e Permissões de Acesso
- **Pessoa Física (`tipo: "pf"`):** Ganha 50 pontos no cadastro; pode doar roupas, resgatar itens na loja e visualizar histórico.
- **Pessoa Jurídica (`tipo: "pj"`):** Ganha 100 pontos no cadastro; pode registrar e promover campanhas comunitárias e emitir relatórios ESG.
- **Ponto de Coleta (`pontoColeta: true`):** Tem permissão operacional para receber pacotes, atualizar status de rastreamento e validar pontos dos doadores.
- **Administrador Geral (`isAdmin: true`):** Acesso total para moderação de catálogo, usuários, auditoria e execução de rotas de seed.

---

## 5. Dicionário de Dados Exaustivo

### 5.1 Entidade / DTOs de Usuário

#### Schema: `UsuarioCadastroDTO` (Payload de Entrada para Cadastro)
| Campo | Tipo | Obrigatório | Validações e Regras | Descrição | Exemplo |
|:---|:---:|:---:|:---|:---|:---|
| `nome` | String | **Sim** | `@NotBlank`, tamanho mínimo 3 | Nome completo ou razão social | `"Mariana Silva"` |
| `email` | String | **Sim** | `@NotBlank`, `@Email`, único | E-mail de acesso corporativo/pessoal | `"mariana@exemplo.com"` |
| `senha` | String | **Sim** | `@NotBlank`, `@Size(min=4)` | Senha em texto plano (convertida em BCrypt) | `"senhaSegura123"` |
| `documento` | String | Não | Formatação livre CPF ou CNPJ | Documento de identificação legal | `"123.456.789-00"` |
| `endereco` | String | Não | Texto livre até 255 caracteres | Endereço completo para coletas | `"Rua das Flores, 120"` |
| `tipo` | String | Não | `pf` (padrão), `pj` ou `admin` | Tipo de entidade cadastrada | `"pf"` |
| `pontoColeta` | Boolean | Não | Padrão: `false` | Indica se opera como ponto credenciado | `false` |

#### Schema: `UsuarioResponseDTO` (Retorno de Usuário / Sessão)
| Campo | Tipo | Nullable | Descrição | Exemplo |
|:---|:---:|:---:|:---|:---|
| `id` | Long (Int64) | Não | Identificador primário no banco | `1` |
| `nome` | String | Não | Nome completo do usuário | `"Beatriz Melo"` |
| `email` | String | Não | E-mail cadastrado | `"beatriz@fatec.sp.gov.br"` |
| `documento` | String | Sim | CPF/CNPJ | `"450.123.890-11"` |
| `endereco` | String | Sim | Endereço | `"Av. Dr. Cyro de Albuquerque, 4750"` |
| `tipo` | String | Não | `pf`, `pj` ou `admin` | `"pf"` |
| `pontoColeta` | Boolean | Não | Habilitação para ponto de coleta | `true` |
| `isAdmin` | Boolean | Não | Privilégios de moderação irrestrita | `false` |
| `pontos` | Integer | Não | Saldo atual de Pontos Verdes sustentáveis | `450` |
| `pecasDoadas` | Integer | Não | Contador total de peças físicas doadas | `14` |
| `dataCadastro` | DateTime | Não | Timestamp ISO 8601 da criação do cadastro | `"2026-11-26T18:00:00"` |
| `token` | String | Sim | Token JWT assinado (presente em login e cadastro) | `"eyJhbGciOiJIUzI1Ni..."` |

---

### 5.2 Entidade / DTOs de Itens de Doação

#### Schema: `ItemDoacaoRequestDTO` (Payload para Criação e Atualização)
| Campo | Tipo | Obrigatório | Validações e Regras | Descrição | Exemplo |
|:---|:---:|:---:|:---|:---|:---|
| `titulo` | String | **Sim** | `@NotBlank`, `@Size(min=3, max=100)` | Título descritivo da peça de roupa | `"Jaqueta Corta-Vento"` |
| `descricao` | String | **Sim** | `@NotBlank`, `@Size(min=5, max=500)` | Detalhamento sobre estado e tecido | `"Peça impermeável revisada"` |
| `categoria` | String | **Sim** | `@NotBlank`, define fator ecológico | Categoria (Jaquetas, Camisas, etc.) | `"Jaquetas"` |
| `tamanho` | String | **Sim** | `@NotBlank`, PP a GG, numérico ou Único | Tamanho da peça de vestuário | `"G"` |
| `quantidade` | Integer | **Sim** | `@NotNull`, `@Min(1)`, padrão: 1 | Quantidade de peças do lote | `1` |
| `modalidade` | String | Não | `Doação` (default), `Troca`, `Venda` | Destinação da peça | `"Doação"` |
| `preco` | Double | Não | Relevante se modalidade for `Venda` | Preço simbólico | `null` ou `25.0` |
| `pontoColeta` | String | **Sim** | `@NotBlank`, local de entrega física | Ponto de coleta credenciado | `"FATEC Itapetininga"` |
| `doador` | String | **Sim** | `@NotBlank`, nome do responsável | Nome do doador | `"Beatriz Melo"` |
| `whatsapp` | String | Não | Contato com DDD (10 ou 11 dígitos) | Telefone/WhatsApp | `"15999990000"` |
| `codigo` | String | Não | Opcional (se nulo, gera `REV-XXXX`) | Código de rastreamento | `"REV-8841"` |
| `fotoUrl` | String | Não | URL HTTPS ou Base64 da imagem | Fotografia da peça | `"https://..."` |
| `status` | String | Não | Padrão: `Aguardando entrega` | Situação física da doação | `"Aguardando entrega"` |

#### Schema: `ItemDoacaoResponseDTO` (Retorno de Consulta)
| Campo | Tipo | Nullable | Descrição | Exemplo |
|:---|:---:|:---:|:---|:---|
| `id` | Long | Não | ID numérico gerado pelo banco de dados | `1` |
| `codigo` | String | Não | Código oficial de rastreamento da peça | `"REV-8841"` |
| `titulo` | String | Não | Título da peça de vestuário | `"Jaqueta Corta-Vento"` |
| `descricao` | String | Não | Descrição detalhada | `"Peça impermeável revisada"` |
| `categoria` | String | Não | Categoria têxtil | `"Jaquetas"` |
| `tamanho` | String | Não | Tamanho | `"G"` |
| `quantidade` | Integer | Não | Quantidade de unidades | `1` |
| `modalidade` | String | Não | Modalidade de destinação | `"Doação"` |
| `preco` | Double | Sim | Preço quando modalidade for Venda | `0.0` |
| `pontoColeta` | String | Não | Local de entrega selecionado | `"FATEC Itapetininga"` |
| `doador` | String | Não | Nome do doador | `"Beatriz Melo"` |
| `whatsapp` | String | Sim | WhatsApp de contato | `"15999990000"` |
| `status` | String | Não | Status de ciclo de vida da doação | `"Aguardando entrega"` |
| `pontosSustentaveis`| Integer | Não | Pontuação ecológica calculada por POO | `50` |
| `fotoUrl` | String | Sim | Link público da foto da peça | `"https://..."` |
| `dataCadastro` | DateTime | Não | Data e hora exata de cadastro | `"2026-11-26T18:00:00"` |

---

### 5.3 Entidade / DTOs de Campanhas Solidárias

#### Schema: `CampanhaRequestDTO` (Payload de Criação e Atualização)
| Campo | Tipo | Obrigatório | Validações e Regras | Descrição | Exemplo |
|:---|:---:|:---:|:---|:---|:---|
| `nome` | String | **Sim** | `@NotBlank`, `@Size(min=3, max=150)` | Nome da campanha solidária | `"Agasalho Solidário 2026"` |
| `descricao` | String | **Sim** | `@NotBlank`, justificativa e propósito | Detalhes sobre a ação | `"Arrecadação emergencial"` |
| `meta` | Integer | **Sim** | `@NotNull`, `@Positive` | Quantidade de peças a arrecadar | `2000` |
| `organizador` | String | Não | Instituição responsável | Entidade ou ONG líder | `"Fundo Social de Solidariedade"` |
| `local` | String | Não | Endereço do polo central | Local de entrega | `"Praça dos Três Poderes"` |
| `itensPrioritarios`| String | Não | Texto com itens separados por vírgula | Peças mais requisitadas | `"Casacos, Cobertores, Meias"` |
| `periodo` | String | Não | Intervalo de datas vigentes | Período de vigência | `"01 Jun – 30 Out 2026"` |
| `status` | String | Não | `Ativa` (padrão) ou `Encerrada` | Situação da campanha | `"Ativa"` |

#### Schema: `CampanhaResponseDTO` (Retorno de Consulta de Campanhas)
| Campo | Tipo | Nullable | Descrição | Exemplo |
|:---|:---:|:---:|:---|:---|
| `id` | Long | Não | ID numérico identificador da campanha | `1` |
| `nome` | String | Não | Nome da iniciativa | `"Agasalho Solidário 2026"` |
| `organizador` | String | Não | Instituição organizadora | `"Fundo Social de Solidariedade"` |
| `local` | String | Não | Local central de coleta | `"Praça dos Três Poderes"` |
| `descricao` | String | Não | Descrição detalhada do projeto | `"Arrecadação emergencial..."` |
| `itensPrioritarios`| Array[String] | Não | Lista estruturada de itens prioritários | `["Casacos", "Cobertores"]` |
| `periodo` | String | Não | Vigência em formato amigável | `"01 Jun – 30 Out 2026"` |
| `arrecadado` | Integer | Não | Saldo de peças arrecadadas até o momento | `1420` |
| `meta` | Integer | Não | Meta numérica estipulada | `2000` |
| `familiasAtendidas`| Integer | Não | Estimativa de famílias impactadas | `310` |
| `status` | String | Não | `Ativa` ou `Encerrada` | `"Ativa"` |
| `dataCadastro` | DateTime | Não | Data e hora de criação da campanha | `"2026-11-26T18:00:00"` |

---

### 5.4 Estrutura de Erro (`ErrorResponse`)

| Campo | Tipo | Nullable | Descrição | Exemplo |
|:---|:---:|:---:|:---|:---|
| `timestamp` | DateTime | Não | Momento exato em que a exceção ocorreu | `"2026-11-26T18:05:00"` |
| `status` | Integer | Não | Código de status HTTP numérico | `400` |
| `error` | String | Não | Razão padronizada HTTP (Reason Phrase) | `"Bad Request"` |
| `message` | String | Não | Mensagem descritiva explicativa do erro | `"Falha na validação dos campos"` |
| `path` | String | Não | Endpoint da requisição que gerou o erro | `"/api/itens"` |
| `details` | Array[String] | Sim | Lista detalhada campo a campo das violações | `["Campo 'titulo': obrigatório"]` |

---

## 6. Especificação Completa de Endpoints

### Módulo de Autenticação & Gestão de Sessão

---

#### 1. `POST /api/auth/cadastro`
- **Descrição:** Registra um novo usuário no banco com senha criptografada via BCrypt, calcula o saldo inicial de pontos ecológicos (50 para PF, 100 para PJ) e retorna a sessão inicializada com token JWT.
- **Autenticação:** Pública (Não requer token).
- **Request Headers:** `Content-Type: application/json`

**Corpo da Requisição (JSON):**
```json
{
  "nome": "Mariana Silva",
  "email": "mariana.silva@exemplo.com",
  "senha": "senhaSegura123",
  "documento": "123.456.789-00",
  "endereco": "Rua das Flores, 120 - Itapetininga/SP",
  "tipo": "pf",
  "pontoColeta": false
}
```

**Respostas:**
- **`201 Created`**:
```json
{
  "id": 3,
  "nome": "Mariana Silva",
  "email": "mariana.silva@exemplo.com",
  "documento": "123.456.789-00",
  "endereco": "Rua das Flores, 120 - Itapetininga/SP",
  "tipo": "pf",
  "pontoColeta": false,
  "isAdmin": false,
  "pontos": 50,
  "pecasDoadas": 0,
  "dataCadastro": "2026-11-26T18:00:00",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJtYXJpYW5hLnNpbHZhQGV4ZW1wbG8uY29tIiwiaWQiOjMsIm5vbWUiOiJNYXJpYW5hIFNpbHZhIiwidGlwbyI6InBmIiwiaXNBZG1pbiI6ZmFsc2UsInBvbnRvQ29sZXRhIjpmYWxzZSwiaWF0IjoxNzMyNjQ0MDAwLCJleHAiOjE3MzI3MzA0MDB9.signature"
}
```
- **`400 Bad Request`** (E-mail duplicado):
```json
{
  "timestamp": "2026-11-26T18:00:01",
  "status": 400,
  "error": "Bad Request",
  "message": "Este e-mail já está cadastrado no sistema.",
  "path": "/api/auth/cadastro",
  "details": null
}
```
- **`400 Bad Request`** (Falha de validação de campo):
```json
{
  "timestamp": "2026-11-26T18:00:01",
  "status": 400,
  "error": "Bad Request",
  "message": "Falha na validação dos campos da requisição",
  "path": "/api/auth/cadastro",
  "details": [
    "Campo 'email': Formato de e-mail inválido",
    "Campo 'senha': A senha deve ter no mínimo 4 caracteres"
  ]
}
```

**Exemplo em cURL:**
```bash
curl -X POST http://localhost:8080/api/auth/cadastro \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "Mariana Silva",
    "email": "mariana.silva@exemplo.com",
    "senha": "senhaSegura123",
    "tipo": "pf"
  }'
```

---

#### 2. `POST /api/auth/login`
- **Descrição:** Autentica o usuário por e-mail e senha. Realiza a conferência de hash BCrypt e converte senhas planas legadas para hash na primeira execução.
- **Autenticação:** Pública.
- **Request Headers:** `Content-Type: application/json`

**Corpo da Requisição (JSON):**
```json
{
  "email": "beatriz@fatec.sp.gov.br",
  "senha": "fatec"
}
```

**Respostas:**
- **`200 OK`**: Retorna `UsuarioResponseDTO` com `token`.
- **`400 Bad Request`** (Senha Incorreta):
```json
{
  "timestamp": "2026-11-26T18:02:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Senha incorreta. Por favor, tente novamente.",
  "path": "/api/auth/login",
  "details": null
}
```
- **`404 Not Found`** (E-mail não localizado):
```json
{
  "timestamp": "2026-11-26T18:02:01",
  "status": 404,
  "error": "Not Found",
  "message": "E-mail não encontrado no banco de dados: inexistente@fatec.sp.gov.br",
  "path": "/api/auth/login",
  "details": null
}
```

---

#### 3. `GET /api/auth/validar-token`
- **Descrição:** Valida a integridade e expiração do JWT enviado no cabeçalho `Authorization: Bearer <token>` e retorna os dados atualizados do usuário.
- **Request Headers:** `Authorization: Bearer <token_jwt>` (Obrigatório)

**Respostas:**
- **`200 OK`**: Retorna os dados do usuário.
- **`401 Unauthorized`**:
```json
{
  "timestamp": "2026-11-26T18:03:00",
  "status": 401,
  "error": "Unauthorized",
  "message": "Token JWT inválido ou expirado.",
  "path": "/api/auth/validar-token",
  "details": null
}
```

---

#### 4. `GET /api/auth/me`
- **Descrição:** Atalho semântico idêntico ao `/api/auth/validar-token` para carregar o perfil da sessão corrente.

---

### Módulo de Gestão de Usuários

---

#### 5. `GET /api/usuarios`
- **Descrição:** Lista todos os usuários cadastrados no banco de dados.
- **Retorno (`200 OK`):** Lista JSON de `UsuarioResponseDTO`.

---

#### 6. `GET /api/usuarios/{id}`
- **Descrição:** Busca o perfil de um usuário específico a partir do seu ID numérico.
- **Parâmetros de Path:** `id` (Long, obrigatório, ex: `1`).
- **Respostas:**
  - `200 OK`: Retorna o objeto do usuário.
  - `404 Not Found`: Retorna `ErrorResponse` informando usuário inexistente.

---

#### 7. `PUT /api/usuarios/{id}/pontos`
- **Descrição:** Adiciona pontos sustentáveis e incrementa a contagem de peças doadas na conta do usuário no banco.
- **Parâmetros de Path:** `id` (Long, obrigatório).
- **Parâmetros de Query:**
  - `pontos` (int, obrigatório): Quantidade de pontos a somar (ex: `50`).
  - `pecas` (int, obrigatório): Quantidade de peças doadas validadas (ex: `1`).
- **Retorno (`200 OK`):** `UsuarioResponseDTO` com saldo atualizado.

**Exemplo em cURL:**
```bash
curl -X PUT "http://localhost:8080/api/usuarios/1/pontos?pontos=50&pecas=1"
```

---

### Módulo de Itens de Doação (Moda Circular)

---

#### 8. `POST /api/itens`
- **Descrição:** Cadastra uma nova peça ou lote de doação. Se o campo `codigo` for nulo, gera automaticamente `REV-XXXX`. Executa a regra de POO da entidade `ItemDoacao` para calcular os `pontosSustentaveis` a partir da categoria e quantidade.
- **Request Headers:** `Content-Type: application/json`

**Corpo da Requisição (JSON):**
```json
{
  "titulo": "Jaqueta Corta-Vento ReVeste",
  "descricao": "Tecido impermeável leve, revisada e higienizada pronta para os dias frios.",
  "categoria": "Jaquetas",
  "tamanho": "G",
  "quantidade": 1,
  "modalidade": "Doação",
  "preco": null,
  "pontoColeta": "Faculdade de Tecnologia (FATEC)",
  "doador": "Beatriz Melo",
  "whatsapp": "15999990000",
  "fotoUrl": "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500",
  "status": "Aguardando entrega"
}
```

**Respostas:**
- **`201 Created`**:
```json
{
  "id": 1,
  "codigo": "REV-8841",
  "fotoUrl": "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500",
  "titulo": "Jaqueta Corta-Vento ReVeste",
  "descricao": "Tecido impermeável leve, revisada e higienizada pronta para os dias frios.",
  "categoria": "Jaquetas",
  "tamanho": "G",
  "quantidade": 1,
  "modalidade": "Doação",
  "preco": 0.0,
  "pontoColeta": "Faculdade de Tecnologia (FATEC)",
  "doador": "Beatriz Melo",
  "whatsapp": "15999990000",
  "status": "Aguardando entrega",
  "pontosSustentaveis": 50,
  "dataCadastro": "2026-11-26T18:10:00"
}
```
- **`400 Bad Request`**:
```json
{
  "timestamp": "2026-11-26T18:10:01",
  "status": 400,
  "error": "Bad Request",
  "message": "Falha na validação dos campos da requisição",
  "path": "/api/itens",
  "details": [
    "Campo 'titulo': O título é obrigatório",
    "Campo 'pontoColeta': O ponto de coleta é obrigatório"
  ]
}
```

---

#### 9. `GET /api/itens`
- **Descrição:** Lista todos os itens de doação cadastrados. Permite filtragem *case-insensitive* por categoria via Query Parameter.
- **Parâmetros de Query Opcionais:**
  - `categoria` (string): Nome da categoria (ex: `Jaquetas`, `Camisas`, `Calças`).
- **Retorno (`200 OK`):** Lista JSON de `ItemDoacaoResponseDTO`.

**Exemplo em cURL:**
```bash
curl -X GET "http://localhost:8080/api/itens?categoria=Jaquetas"
```

---

#### 10. `GET /api/itens/{id}`
- **Descrição:** Recupera os dados completos de um item específico por ID numérico.
- **Parâmetros de Path:** `id` (Long, obrigatório, ex: `1`).
- **Respostas:**
  - `200 OK`: `ItemDoacaoResponseDTO`.
  - `404 Not Found`: Retorna `ErrorResponse` com mensagem `"Item de Doação não encontrado com ID: 999"`.

---

#### 11. `PUT /api/itens/{id}`
- **Descrição:** Atualiza os dados de um item de doação existente. Recalcula os `pontosSustentaveis` caso a categoria ou a quantidade tenham sido modificadas.
- **Parâmetros de Path:** `id` (Long, obrigatório).
- **Request Body:** Mesmo formato do `POST /api/itens`.
- **Respostas:**
  - `200 OK`: `ItemDoacaoResponseDTO` com atributos atualizados.
  - `400 Bad Request`: Dados inválidos.
  - `404 Not Found`: ID inexistente.

---

#### 12. `DELETE /api/itens/{id}`
- **Descrição:** Exclui permanentemente o registro de um item ou lote de doação.
- **Parâmetros de Path:** `id` (Long, obrigatório).
- **Respostas:**
  - `204 No Content`: Exclusão executada com sucesso (Corpo vazio).
  - `404 Not Found`: Item não localizado para exclusão.

---

### Módulo de Campanhas Solidárias

---

#### 13. `GET /api/campanhas`
- **Descrição:** Lista todas as campanhas solidárias comunitárias cadastradas, com percentual de arrecadação e itens prioritários.
- **Retorno (`200 OK`):** Lista JSON de `CampanhaResponseDTO`.

---

#### 14. `GET /api/campanhas/{id}`
- **Descrição:** Busca os detalhes de uma campanha específica por ID.
- **Respostas:** `200 OK` ou `404 Not Found`.

---

#### 15. `POST /api/campanhas`
- **Descrição:** Cadastra uma nova campanha comunitária solidária.
- **Request Headers:** `Content-Type: application/json`

**Corpo da Requisição (JSON):**
```json
{
  "nome": "Agasalho Solidário 2026",
  "organizador": "Fundo Social de Solidariedade",
  "local": "Praça dos Três Poderes, Centro · Itapetininga/SP",
  "descricao": "Arrecadação emergencial de agasalhos e cobertores para frentes frias.",
  "itensPrioritarios": "Casacos de frio, Cobertores, Meias adultas e infantis, Moletom",
  "periodo": "01 Jun – 30 Out 2026",
  "meta": 2000,
  "status": "Ativa"
}
```

**Respostas:**
- **`201 Created`**: Objeto da campanha criada.
- **`400 Bad Request`**: Dados ausentes ou meta inválida.

---

#### 16. `PUT /api/campanhas/{id}`
- **Descrição:** Atualiza os dados de uma campanha existente.
- **Respostas:** `200 OK` com dados atualizados ou `404 Not Found`.

---

#### 17. `DELETE /api/campanhas/{id}`
- **Descrição:** Remove uma campanha solidária por ID.
- **Respostas:** `204 No Content` ou `404 Not Found`.

---

### Módulo BFF e Fallback Resiliente (Next.js)

O Front-end Next.js implementa rotas de contingência em `app/api/*` para garantir alta disponibilidade mesmo se o backend Java estiver em manutenção:

1. **`GET /api/campanhas` & `POST /api/campanhas`**:
   - Tenta consumir a API Java em `JAVA_API_BASE_URL/api/campanhas`.
   - Se a requisição falhar (conexão recusada ou timeout), o Next.js chaveia para o Prisma ORM (`prisma.campanha.findMany()` / `prisma.campanha.create()`).
2. **`GET /api/doacoes` & `POST /api/doacoes`**:
   - Tenta consumir a API Java em `JAVA_API_BASE_URL/api/itens`.
   - Se indisponível, executa via Prisma ORM na tabela `Doacao` do PostgreSQL/Supabase.
3. **`GET /api/seed`**:
   - Endpoint utilitário para demonstrações avaliativas: popula o banco com os usuários padrão (`beatriz@fatec.sp.gov.br`, `admin@reveste.com.br`), campanhas municipais de Itapetininga/SP e o catálogo da vitrine circular upcycling.

---

## 7. Diagrama de Sequência de Doação e Resiliência BFF

```mermaid
sequenceDiagram
    autonumber
    actor Doador as Doador (Interface Web)
    participant NextBFF as Next.js API (/api/doacoes)
    participant JavaAPI as Back-end Java (/api/itens)
    participant PrismaDB as Prisma ORM (Supabase)

    Doador->>NextBFF: POST /api/doacoes {titulo, categoria, quantidade, pontoDestino}
    NextBFF->>JavaAPI: fetch("http://localhost:8080/api/itens", POST)
    
    alt Back-end Java Online
        JavaAPI->>JavaAPI: ItemDoacao.calcularPontosSustentaveis()
        JavaAPI-->>NextBFF: HTTP 201 Created + ItemDoacaoResponseDTO
        NextBFF-->>Doador: HTTP 201 Created (Origem: Java Spring Boot)
    else Back-end Java Offline / Erro de Conexão
        NextBFF->>NextBFF: Captura catch() de contingência
        NextBFF->>PrismaDB: prisma.doacao.create({ data: {...} })
        PrismaDB-->>NextBFF: Registro criado no PostgreSQL
        NextBFF-->>Doador: HTTP 201 Created (Origem: Resiliência Prisma)
    end
```

---

## 8. Guia de Importação no Postman e Swagger

### 8.1 Importando no Postman
1. Abra o **Postman** e clique em **Import** (canto superior esquerdo).
2. Selecione o arquivo [`reveste-api.postman_collection.json`](file:///C:/Users/bzmel/Documents/FATEC/Eng.%20Soft/reveste/reveste-api.postman_collection.json) presente na raiz deste projeto.
3. As variáveis `baseUrl` (`http://localhost:8080`) e `token` já virão pré-configuradas.
4. Execute a requisição **"POST Login de Usuário"**; o script de pós-execução capturará automaticamente o token JWT e preencherá a variável para todas as demais chamadas autenticadas!

### 8.2 Importando no Swagger Editor / Insomnia
1. Abra o [Swagger Editor](https://editor.swagger.io/) ou Insomnia.
2. Importe o arquivo [`openapi.yaml`](file:///C:/Users/bzmel/Documents/FATEC/Eng.%20Soft/reveste/openapi.yaml).
3. Toda a árvore de modelos, esquemas DTO, respostas de erro e exemplos estará pronta para testes interativos e geração de código de clientes em qualquer linguagem (TypeScript, Java, Python, C#).
