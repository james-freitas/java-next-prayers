# 🙏 Prayers — Monorepo (Java 17 + Spring Boot 3 + Next.js)

Aplicação full-stack para registrar orações pessoais.  
Backend em **Java 17 + Spring Boot 3**, frontend em **Next.js 14**, banco **PostgreSQL 16**, ambiente de desenvolvimento via **VS Code Dev Containers**.

---

## Arquitetura

```
┌─────────────────────────────────────────────────────────────────────┐
│   Dev Container — mcr.microsoft.com/devcontainers/java:17-bookworm  │
│                   + Node 20 (feature)                               │
│                                                                     │
│   ┌──────────────┐    REST/JSON     ┌──────────────────────────┐   │
│   │  Next.js 14  │ ───────────────▶ │  Spring Boot 3 (Tomcat)  │   │
│   │  Port 3000   │ ◀─────────────── │  Port 8080               │   │
│   │  NextAuth    │   Bearer JWT     │  Spring Security + JPA   │   │
│   └──────────────┘                  └────────────┬─────────────┘   │
│                                                  │ db:5432          │
└──────────────────────────────────────────────────┼─────────────────┘
                                                   │
                                ┌──────────────────▼──────────────┐
                                │   PostgreSQL 16                  │
                                │   Container separado             │
                                │   Port 5432                      │
                                └─────────────────────────────────┘
```

### Fluxo de autenticação

```
Browser            Next.js              Spring Boot
   │                  │                     │
   │── POST /login ──▶│                     │
   │                  │── POST /auth/login ▶│
   │                  │◀── { token, user } ─│
   │    NextAuth armazena JWT na sessão     │
   │                  │                     │
   │── GET /persons ─▶│                     │
   │                  │── GET /persons ────▶│
   │                  │   Authorization:    │
   │                  │   Bearer <JWT>      │
   │                  │◀── persons[] ──────│
   │◀── persons[] ───│                     │
```

---

## Estrutura do monorepo

```
prayers/
├── .devcontainer/
│   ├── devcontainer.json       # Config do VS Code Dev Container
│   └── docker-compose.yml      # 2 serviços: devcontainer + db
│
├── backend/                    # Java 17 + Spring Boot 3
│   ├── src/main/java/app/prayers/
│   │   ├── PrayersApplication.java
│   │   ├── controller/
│   │   │   ├── AuthController.java     # POST /auth/signup, /auth/login
│   │   │   ├── PersonController.java   # GET/POST /persons, DELETE /:id, POST /reasons
│   │   │   └── PrayerController.java   # GET/POST /prayers
│   │   ├── service/
│   │   │   ├── AuthService.java
│   │   │   ├── PersonService.java
│   │   │   ├── PrayerService.java
│   │   │   └── DataInitializer.java    # @Profile("seed")
│   │   ├── repository/
│   │   │   ├── UserRepository.java
│   │   │   ├── PersonRepository.java
│   │   │   ├── ReasonRepository.java
│   │   │   └── PrayerRepository.java
│   │   ├── model/
│   │   │   ├── User.java
│   │   │   ├── PersonToPrayerTo.java
│   │   │   ├── ReasonsToPray.java
│   │   │   └── Prayer.java
│   │   ├── dto/                        # Request/Response DTOs
│   │   ├── security/
│   │   │   ├── JwtService.java         # Geração e validação de JWT
│   │   │   ├── JwtAuthFilter.java      # OncePerRequestFilter
│   │   │   └── SecurityConfig.java     # Spring Security + CORS
│   │   └── exception/
│   │       ├── ApiException.java
│   │       └── GlobalExceptionHandler.java  # @RestControllerAdvice
│   ├── src/main/resources/
│   │   ├── application.yml             # Config Spring Boot
│   │   └── db/migration/
│   │       └── V1__init.sql            # Flyway — schema completo
│   ├── build.gradle
│   ├── settings.gradle
│   ├── gradlew
│   ├── api.http                        # REST Client para VS Code
│   └── .env.example
│
└── frontend/                   # Next.js 14 App Router
    ├── src/
    │   ├── app/
    │   │   ├── api/auth/
    │   │   │   ├── [...nextauth]/route.ts
    │   │   │   └── signup/route.ts
    │   │   ├── login/page.tsx
    │   │   ├── signup/page.tsx
    │   │   ├── dashboard/page.tsx      # Server Component (SSR)
    │   │   ├── persons/page.tsx        # Client Component
    │   │   └── prayers/page.tsx        # Client Component
    │   ├── components/ui/              # shadcn/ui components
    │   ├── lib/
    │   │   ├── api.ts                  # fetch wrapper (porta 8080)
    │   │   ├── auth.ts                 # NextAuth → Spring Boot
    │   │   ├── use-api.ts              # Hook com JWT automático
    │   │   └── validations.ts          # Schemas Zod
    │   └── types/next-auth.d.ts
    └── .env.example
```

> **Não há Dockerfiles customizados.** O dev container usa diretamente a imagem
> `mcr.microsoft.com/devcontainers/java:17-bookworm` da Microsoft, que já inclui
> Java 17, Gradle e todas as ferramentas necessárias.
> Node 20 é adicionado via feature do devcontainer.

---

## Pré-requisitos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [VS Code](https://code.visualstudio.com/) com a extensão [Dev Containers](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-containers)

---

## ⚠️ Permissão do `gradlew` — leia antes de começar

O arquivo `backend/gradlew` é um shell script Unix que precisa do bit de execução (`+x`).
Esse bit **é perdido automaticamente** ao descompactar um `.zip` no Windows ou macOS.

### Como verificar se o problema existe

Abra um terminal na pasta `backend/` e rode:

```bash
ls -la gradlew
```

Se a saída **não** tiver o `x` nas permissões, o problema existe:

```
# ❌ Sem permissão de execução (vai dar erro)
-rw-r--r-- 1 user user 6866 gradlew

# ✅ Com permissão de execução (correto)
-rwxr-xr-x 1 user user 6866 gradlew
```

### Como corrigir — escolha uma opção

**Opção A — Corrigir no terminal antes de abrir o container** (mais simples):
```bash
# No seu terminal local, dentro da pasta do projeto
chmod +x backend/gradlew
```

**Opção B — Corrigir no Git para nunca mais precisar fazer isso** (recomendado):
```bash
git add backend/gradlew
git update-index --chmod=+x backend/gradlew
git commit -m "fix: mark gradlew as executable"
```

**Opção C — Se já estiver dentro do container e der erro ao rodar `./gradlew`**:
```bash
# Corrige permissão E baixa o gradle-wrapper.jar
curl -sL https://github.com/gradle/gradle/raw/v8.8.0/gradle/wrapper/gradle-wrapper.jar \
  -o /workspace/backend/gradle/wrapper/gradle-wrapper.jar
chmod +x /workspace/backend/gradlew
./gradlew bootRun
```

> O `postCreateCommand` já roda `chmod +x` automaticamente quando o container
> é criado pela primeira vez. O problema reaparece se o container for recriado
> e o arquivo `gradlew` vier de um zip descompactado sem o bit `+x`.

---

## Setup — Passo a passo

### 1. Abrir no Dev Container

```
Abra a pasta no VS Code → clique em "Reopen in Container"
```

O VS Code irá automaticamente:
1. Baixar a imagem `mcr.microsoft.com/devcontainers/java:17-bookworm`
2. Subir o container PostgreSQL
3. Rodar o `postCreateCommand`:
   ```bash
   # Baixa o gradle-wrapper.jar (necessário para o gradlew funcionar)
   curl -sL https://github.com/gradle/gradle/raw/v8.8.0/gradle/wrapper/gradle-wrapper.jar \
     -o /workspace/backend/gradle/wrapper/gradle-wrapper.jar

   # Garante permissão de execução
   chmod +x /workspace/backend/gradlew

   # Baixa dependências e instala pacotes do frontend
   cd /workspace/backend && ./gradlew dependencies --no-daemon
   cd /workspace/frontend && npm install
   ```

> **Por que o `gradle-wrapper.jar` precisa ser baixado?**  
> O arquivo `.jar` é um binário que o Git e os zips descartam ou corrompem
> dependendo da plataforma e das configurações. A forma mais confiável é
> baixá-lo direto do repositório oficial do Gradle no `postCreateCommand`,
> garantindo que sempre seja o arquivo correto para a versão 8.8.

> O cache do Gradle (`.gradle/`) e o `build/` não estão no repositório.

---

### 2. Configurar variáveis de ambiente do frontend

```bash
cp frontend/.env.example frontend/.env
```

O backend usa `application.yml` com variáveis já injetadas pelo `docker-compose.yml`, sem necessidade de `.env` separado.

---

### 3. Rodar o backend

```bash
cd /workspace/backend
./gradlew bootRun
```

> Se aparecer `Permission denied`, rode primeiro:
> ```bash
> chmod +x /workspace/backend/gradlew
> ```

O Flyway aplica as migrations automaticamente na inicialização. Saída esperada:

```
INFO  o.f.core.internal.command.DbMigrate : Migrating schema "public" to version "1 - init"
INFO  o.f.core.internal.command.DbMigrate : Successfully applied 1 migration
INFO  app.prayers.PrayersApplication      : Started PrayersApplication in 4.2 seconds
```

---

### 4. Rodar o frontend

Abra um segundo terminal (`Ctrl+Shift+5` divide o terminal):

```bash
cd /workspace/frontend
npm run dev
```

Acesse **http://localhost:3000** no navegador.

---

### 5. Seed — dados de exemplo (opcional)

```bash
cd /workspace/backend
./gradlew bootRun --args='--spring.profiles.active=seed'
```

---

## Verificar se tudo está funcionando

```bash
curl http://localhost:8080/actuator/health
# → {"status":"UP"}
```

---

## API REST — Referência completa

> Use o arquivo `backend/api.http` com a extensão **REST Client** do VS Code
> para testar todos os endpoints com um clique.

> **Atenção:** Spring Boot retorna JSON em **camelCase** (ex: `avatarColor`, `prayedAt`, `personId`).

### Autenticação

| Método | Rota           | Auth | Body                        |
|--------|----------------|------|-----------------------------|
| POST   | `/auth/signup` | ❌   | `{ name, email, password }` |
| POST   | `/auth/login`  | ❌   | `{ email, password }`       |

Resposta do login:
```json
{
  "token": "eyJhbGci...",
  "user": { "id": "...", "name": "Demo User", "email": "demo@prayers.app", "createdAt": "..." }
}
```

### Pessoas

| Método | Rota             | Auth | Descrição                                  |
|--------|------------------|------|--------------------------------------------|
| GET    | `/persons`       | ✅   | Lista com motivos e contagem de orações    |
| POST   | `/persons`       | ✅   | `{ name, description?, avatar_color? }`    |
| DELETE | `/persons/{id}`  | ✅   | Remove pessoa e todos os seus dados        |

### Motivos de oração

| Método | Rota               | Auth | Descrição                              |
|--------|--------------------|------|----------------------------------------|
| POST   | `/persons/reasons` | ✅   | `{ person_id, title, description? }`   |

### Orações

| Método | Rota       | Auth | Descrição                               |
|--------|------------|------|-----------------------------------------|
| GET    | `/prayers` | ✅   | Últimas 200, com pessoa e motivo        |
| POST   | `/prayers` | ✅   | `{ person_id, reason_id?, notes? }`     |

### Health

| Método | Rota               | Auth | Descrição            |
|--------|--------------------|------|----------------------|
| GET    | `/actuator/health` | ❌   | Status da aplicação  |

---

## Variáveis de ambiente

### Backend — injetadas via `docker-compose.yml` (sem arquivo `.env`)

| Variável      | Valor padrão          | Descrição                       |
|---------------|-----------------------|---------------------------------|
| `DB_HOST`     | `db`                  | Host do PostgreSQL              |
| `DB_PORT`     | `5432`                | Porta do PostgreSQL             |
| `DB_NAME`     | `prayers`             | Nome do banco                   |
| `DB_USER`     | `postgres`            | Usuário do banco                |
| `DB_PASSWORD` | `postgres`            | Senha do banco                  |
| `JWT_SECRET`  | `dev-jwt-secret-…`    | Chave de assinatura JWT (≥32 chars) |
| `FRONTEND_URL`| `http://localhost:3000` | Origin permitido (CORS)       |

### Frontend (`frontend/.env`)

| Variável              | Valor padrão            | Descrição                          |
|-----------------------|-------------------------|------------------------------------|
| `NEXTAUTH_URL`        | `http://localhost:3000` | URL canônica do NextAuth           |
| `NEXTAUTH_SECRET`     | `dev-nextauth-secret-…` | Chave de criptografia da sessão    |
| `BACKEND_URL`         | `http://localhost:8080` | URL do Spring Boot — usado no SSR  |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8080` | URL do Spring Boot — usado no browser |

---

## Extensões VS Code instaladas automaticamente

| Extensão                              | Função                                       |
|---------------------------------------|----------------------------------------------|
| `vscjava.vscode-java-pack`            | IntelliSense, debug e refactoring Java       |
| `vmware.vscode-spring-boot`           | Spring Boot Dashboard e live beans           |
| `vscjava.vscode-gradle`               | Suporte a Gradle no VS Code                  |
| `dbaeumer.vscode-eslint`              | Lint TypeScript em tempo real                |
| `esbenp.prettier-vscode`              | Formatação automática ao salvar              |
| `ms-vscode.vscode-typescript-next`    | TypeScript nightly                           |
| `mtxr.sqltools` + driver PG           | Cliente SQL integrado no VS Code             |
| `humao.rest-client`                   | Testar endpoints via `api.http`              |
| `rangav.vscode-thunder-client`        | GUI alternativa para testar APIs             |
| `bradlc.vscode-tailwindcss`           | Autocomplete de classes Tailwind             |
| `christian-kohler.path-intellisense`  | Autocomplete de imports                      |
| `streetsidesoftware.code-spell-checker` | Corretor ortográfico                       |

---

## Modelo de dados

```
users
 └── persons_to_pray  (1:N)
      └── reasons_to_pray  (1:N)
      └── prayers          (1:N) ←── também ligado a users
```

```sql
users            id UUID PK, name, email UNIQUE, password, created_at, updated_at
persons_to_pray  id UUID PK, user_id → users(CASCADE), name, description, avatar_color
reasons_to_pray  id UUID PK, person_id → persons_to_pray(CASCADE), title, description, is_active
prayers          id UUID PK, user_id → users(CASCADE), person_id → persons_to_pray(CASCADE),
                 reason_id → reasons_to_pray(SET NULL), notes, prayed_at
```

Migrations gerenciadas pelo **Flyway** — aplicadas automaticamente no startup do Spring Boot.

---

## Produção

1. Gere segredos fortes:
```bash
openssl rand -base64 32  # → JWT_SECRET
openssl rand -base64 32  # → NEXTAUTH_SECRET
```

2. Compile o JAR executável:
```bash
cd backend
./gradlew bootJar
# Gerado em: build/libs/prayers-backend-0.1.0.jar
java -jar build/libs/prayers-backend-0.1.0.jar
```

3. Build do Next.js:
```bash
cd frontend
npm run build
npm start
```

4. Ajuste `FRONTEND_URL`, `BACKEND_URL` e `NEXT_PUBLIC_API_URL` para as URLs reais de produção.
