# 🌿 ReVeste — Back-end em Java (Spring Boot)
### Projeto de Programação Orientada a Objetos (POO) & Engenharia de Software — FATEC

API RESTful completa desenvolvida com **Java 17** e **Spring Boot 3**, com persistência via Spring Data JPA, banco de dados H2, documentação interativa automatizada com **Swagger/OpenAPI (springdoc)** e integração direta com a interface web React / Next.js do ReVeste.

---

## 🚀 Como Executar o Back-end

### Pré-requisitos
* **Java Development Kit (JDK) 17 ou superior**
* **Apache Maven 3.8+** (ou executar via IntelliJ IDEA / VS Code com a extensão Java Extension Pack)

### Executando pelo terminal
Dentro da pasta `backend-java`:
```bash
# Compilar e iniciar o servidor
mvn clean spring-boot:run
```
Ou no Windows, basta dar dois cliques no arquivo:
```cmd
iniciar-backend.bat
```

Após iniciar, o servidor estará escutando na porta **`8080`**.

---

## 📖 Documentação Interativa Swagger / OpenAPI

Com o back-end em execução, acesse no seu navegador:

👉 **[http://localhost:8080/swagger-ui/index.html](http://localhost:8080/swagger-ui/index.html)**

JSON da especificação OpenAPI v3:
👉 **[http://localhost:8080/v3/api-docs](http://localhost:8080/v3/api-docs)**

---

## ☁️ Banco de Dados PostgreSQL (Supabase na Nuvem)

O back-end conecta-se ao banco de dados PostgreSQL do **Supabase** via variáveis de ambiente com suporte a fallback:
* **Tabelas sincronizadas automaticamente:** `usuarios`, `itens_doacao` e `campanhas`
* **Persistência permanente na nuvem:** todos os cadastros, logins, doações e campanhas ficam gravados diretamente no Supabase!

---

## 🔒 Segurança & Autenticação (BCrypt + JWT RFC 7519)
1. **Criptografia de Senhas (BCrypt):** Senhas nunca são persistidas em texto puro. O sistema utiliza `BCryptPasswordEncoder` com salt dinâmico e suporte automático a migração transparente de senhas legadas.
2. **Tokens JWT:** Ao autenticar (`/api/auth/login`) ou cadastrar (`/api/auth/cadastro`), o servidor gera e devolve um token assinado com HMAC-SHA256, contendo identificação, perfil e validade do usuário.
3. **Validação de Sessão:** O endpoint `/api/auth/validar-token` (ou `/api/auth/me`) recebe o cabeçalho `Authorization: Bearer <token>` para validar a sessão e retornar os dados do perfil.

---

## 📡 Endpoints e Verbos HTTP (CRUD)

### Itens de Doação (`/api/itens`)
| Operação | Método | Endpoint | Descrição | Códigos de Resposta |
| :--- | :--- | :--- | :--- | :--- |
| **Criar Item** | `POST` | `/api/itens` | Cadastra uma nova peça/lote e calcula pontos POO | `201 Created`, `400 Bad Request` |
| **Listar Todos** | `GET` | `/api/itens` | Retorna todos os itens cadastrados | `200 OK` |
| **Buscar por ID** | `GET` | `/api/itens/{id}` | Retorna um item específico pelo seu ID | `200 OK`, `404 Not Found` |
| **Atualizar Item**| `PUT` | `/api/itens/{id}` | Atualiza todas as informações do item | `200 OK`, `400 Bad Request`, `404 Not Found` |
| **Deletar Item** | `DELETE`| `/api/itens/{id}` | Remove um item específico pelo ID | `204 No Content`, `404 Not Found` |

### Campanhas Solidárias (`/api/campanhas`)
| Operação | Método | Endpoint | Descrição | Códigos de Resposta |
| :--- | :--- | :--- | :--- | :--- |
| **Criar Campanha** | `POST` | `/api/campanhas` | Cadastra uma nova campanha comunitária | `201 Created`, `400 Bad Request` |
| **Listar Todas** | `GET` | `/api/campanhas` | Retorna todas as campanhas solidárias ativas | `200 OK` |
| **Buscar por ID** | `GET` | `/api/campanhas/{id}` | Retorna dados detalhados da campanha | `200 OK`, `404 Not Found` |
| **Atualizar Campanha** | `PUT` | `/api/campanhas/{id}` | Atualiza metas e dados da campanha | `200 OK`, `400 Bad Request` |
| **Deletar Campanha** | `DELETE`| `/api/campanhas/{id}` | Remove uma campanha pelo ID | `204 No Content`, `404 Not Found` |

### Autenticação & Usuários (`/api/auth` e `/api/usuarios`)
| Operação | Método | Endpoint | Descrição | Códigos de Resposta |
| :--- | :--- | :--- | :--- | :--- |
| **Cadastrar Usuário** | `POST` | `/api/auth/cadastro` | Persiste usuário com senha criptografada em BCrypt | `201 Created`, `400 Bad Request` |
| **Login com JWT** | `POST` | `/api/auth/login` | Autentica e gera token JWT de sessão | `200 OK`, `400 Bad Request`, `404 Not Found` |
| **Validar Token** | `GET` | `/api/auth/validar-token` | Valida token Bearer JWT e retorna perfil logado | `200 OK`, `401 Unauthorized` |
| **Listar Usuários** | `GET` | `/api/usuarios` | Lista perfis cadastrados no banco | `200 OK` |
| **Creditar Pontos** | `PUT` | `/api/usuarios/{id}/pontos` | Adiciona pontos verdes e peças doadas | `200 OK`, `404 Not Found` |

### Exemplo de Payload JSON para POST / PUT:
```json
{
  "titulo": "Casaco de Lã Sustentável",
  "descricao": "Casaco térmico higienizado, sem furos ou manchas, 100% lã natural",
  "categoria": "Agasalhos",
  "tamanho": "G",
  "quantidade": 1,
  "modalidade": "Doação",
  "preco": null,
  "pontoColeta": "Faculdade de Tecnologia (FATEC)",
  "doador": "Beatriz Melo",
  "whatsapp": "15998765432",
  "status": "DISPONIVEL"
}
```

---

## 🏛️ Conceitos de POO Aplicados
1. **Encapsulamento:** Atributos privados na entidade `ItemDoacao`, com getters/setters e métodos de domínio.
2. **Métodos de Domínio:** A lógica de cálculo de pontos ecológicos (`calcularPontosSustentaveis()`) está encapsulada dentro do modelo de objeto.
3. **Divisão em Camadas (Separation of Concerns):**
   - `model`: Entidades JPA de domínio.
   - `dto`: Validações de entrada (`@NotBlank`, `@Min`, `@Size`) e desacoplamento de transporte.
   - `repository`: Interfaces estendendo `JpaRepository`.
   - `service`: Camada de regras de negócio com controle transacional (`@Transactional`).
   - `controller`: Exposição RESTful com anotações OpenAPI (`@Operation`, `@ApiResponse`, `@Tag`).
   - `exception`: Manipulador global de exceções padronizado (`@RestControllerAdvice`).
