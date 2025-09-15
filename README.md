# 🏗️ Multi-Schema Prisma API: Uma Solução Robusta para Multi-Tenancy com Isolamento de Dados no PostgreSQL

> **Construa aplicações SaaS escaláveis e seguras com isolamento de dados por schema PostgreSQL, utilizando Node.js, Prisma e TypeScript.**

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green.svg)](https://nodejs.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5.x-blue.svg)](https://prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14%2B-blue.svg)](https://postgresql.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://typescriptlang.org/)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

Este projeto apresenta uma arquitetura de API Node.js **enterprise-ready** projetada especificamente para **multi-tenancy**, abordando os desafios críticos de isolamento de dados em ambientes SaaS. A solução combina a flexibilidade e o poder do Prisma ORM com a segurança e a performance inerentes ao isolamento por schemas no PostgreSQL.

---

## 🎯 Visão Geral e Justificativa Arquitetural

A gestão de dados em aplicações multi-tenant é um dos pilares para garantir segurança, compliance e escalabilidade. Esta arquitetura foi concebida para resolver problemas comuns e oferecer uma base sólida para sistemas complexos.

### O Problema que Resolvemos
Em cenários multi-tenant, o isolamento de dados é paramount. Abordagens comuns frequentemente falham em um ou mais dos seguintes pontos:
- 🔥 **Isolamento de dados crítico**: A falha em isolar dados de diferentes tenants pode levar a vazamentos de informações sensíveis e violações de compliance.
- ⚡ **Performance degradada**: Soluções como Row-Level Security (RLS) podem introduzir overhead significativo em queries complexas e em larga escala, impactando a performance geral da aplicação.
- 🔧 **Complexidade operacional**: Gerenciar múltiplos bancos de dados (database-per-tenant) ou instâncias de banco de dados pode ser um pesadelo operacional, aumentando custos e a complexidade de manutenção.
- 🛡️ **Compliance e auditoria**: Regulamentações como GDPR e SOC2 exigem uma separação clara e auditável dos dados, o que é difícil de alcançar sem um isolamento físico ou lógico robusto.

### Nossa Solução: Schema-Based Multi-Tenancy
Adotamos uma estratégia de **isolamento por schema PostgreSQL** para oferecer uma solução que é ao mesmo tempo segura, performática e gerenciável:
- 🏛️ **Schema-based isolation**: Cada tenant opera em seu próprio schema dentro de um único banco de dados PostgreSQL, garantindo isolamento completo e físico dos dados. Isso simplifica backups, restores e auditorias específicas por tenant.
- 🔄 **Cross-schema joins**: Apesar do isolamento, a arquitetura permite a execução de queries complexas que envolvem dados de múltiplos schemas (e.g., um schema `public` para dados globais e schemas `tenant_x` para dados específicos), facilitando a construção de funcionalidades avançadas como dashboards de analytics ou relatórios consolidados.
- 🚀 **Type-safe operations**: A combinação de Prisma ORM e TypeScript oferece uma experiência de desenvolvimento end-to-end com segurança de tipos, minimizando erros em tempo de execução e melhorando a manutenibilidade do código.
- 📦 **Clean Architecture**: Implementamos um padrão de arquitetura limpa com Repository Pattern e uma camada de negócio bem definida, promovendo a separação de preocupações, testabilidade e escalabilidade.
- ⚡ **Production-ready**: A API inclui funcionalidades essenciais para produção, como connection pooling otimizado, tratamento de erros robusto e middlewares para gerenciamento de tenant.

---

## 🚀 Quick Start

Para colocar a API em funcionamento rapidamente, siga os passos abaixo:

```bash
# 1. Clone o repositório
git clone https://github.com/MatheusConstantino/multi-schema-prisma-api.git
cd multi-schema-prisma-api

# 2. Instale as dependências
npm install

# 3. Configure o ambiente
cp .env.example .env
# Edite o arquivo .env com suas configurações de banco de dados PostgreSQL.
# Certifique-se de que o usuário do banco de dados tem permissões para criar schemas.

# 4. Configure o banco de dados
npx prisma generate # Gera o Prisma Client com base no schema.prisma
npx prisma migrate dev --name init # Aplica as migrações iniciais e cria os schemas padrão (e.g., public)

# 5. Inicie o servidor de desenvolvimento
npm run dev
# 🎉 A API estará rodando em http://localhost:3000
```

**Teste imediato da API:**
```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -H "x-tenant-schema: public" \
  -d '{"name": "João Silva", "email": "joao@empresa.com"}'
```
Este comando criará um novo usuário no schema `public`.

---

## 🏗️ Arquitetura Detalhada

A arquitetura da API é modular e segue princípios de Clean Architecture para garantir manutenibilidade, testabilidade e escalabilidade.

### Fluxo de Dados
O diagrama abaixo ilustra o fluxo de uma requisição HTTP através da API, destacando as camadas e o papel do isolamento por schema.

```mermaid
graph TB
    A[🌐 HTTP Request] --> B[📍 Router]
    B --> C[🏢 Tenant Middleware]
    C --> D[🎯 Controller]
    D --> E[✅ Zod Validation]
    E --> F[💼 Business Layer]
    F --> G[📊 Repository]
    G --> H[🔄 Prisma Client]
    H --> I[(🐘 PostgreSQL)]
    
    subgraph "🏛️ Schema Isolation"
        I1[(public)]
        I2[(private)]
        I3[(tenant_n)]
    end
    
    H --> I1
    H --> I2
    H --> I3
    
    style C fill:#e1f5fe,stroke:#3498db,stroke-width:2px
    style F fill:#f3e5f5,stroke:#9b59b6,stroke-width:2px
    style G fill:#e8f5e8,stroke:#27ae60,stroke-width:2px
    style H fill:#ffe0b2,stroke:#f39c12,stroke-width:2px
    style I fill:#bbdefb,stroke:#2196f3,stroke-width:2px
    style I1 fill:#e0f2f7,stroke:#03a9f4,stroke-width:1px
    style I2 fill:#e0f2f7,stroke:#03a9f4,stroke-width:1px
    style I3 fill:#e0f2f7,stroke:#03a9f4,stroke-width:1px
```

1.  **🌐 HTTP Request**: A requisição inicial chega ao servidor.
2.  **📍 Router**: O Express Router direciona a requisição para o handler apropriado.
3.  **🏢 Tenant Middleware**: Este middleware é crucial. Ele intercepta a requisição, extrai o `x-tenant-schema` (e `x-join-schema`, se presente) dos headers e configura o contexto do Prisma Client para operar no schema correto. Isso garante que todas as operações subsequentes de banco de dados sejam isoladas para o tenant especificado.
4.  **🎯 Controller**: Responsável por receber a requisição HTTP, chamar a camada de negócio e retornar a resposta. Mantém a lógica HTTP separada da lógica de negócio.
5.  **✅ Zod Validation**: Antes de processar a requisição, os dados de entrada são validados usando Zod, garantindo que apenas dados bem-formados cheguem à camada de negócio.
6.  **💼 Business Layer**: Contém a lógica de negócio central da aplicação. Orquestra as operações, aplicando regras de negócio e interagindo com a camada de repositório.
7.  **📊 Repository**: Abstrai a camada de persistência de dados. Define interfaces para operações CRUD e outras interações com o banco de dados, permitindo que a camada de negócio seja agnóstica à tecnologia de persistência.
8.  **🔄 Prisma Client**: O ORM que interage diretamente com o PostgreSQL. Configurado dinamicamente pelo Tenant Middleware para apontar para o schema correto.
9.  **🐘 PostgreSQL**: O banco de dados relacional que armazena os dados, com schemas isolados para cada tenant.

### Estrutura do Projeto
A organização do código reflete a arquitetura limpa, com pastas bem definidas para cada responsabilidade:

```
📁 prisma/
└── schema.prisma                    # 📋 Schema principal do Prisma, define os modelos de dados.
📁 srv/
├── 📁 @types/
│   └── express.d.ts                 # 🔧 Extensões de tipos para o Express, como `req.tenantSchema`.
├── 📁 api/
│   ├── 📁 controllers/              # 🎯 Handlers HTTP que orquestram a lógica de requisição/resposta.
│   ├── 📁 middlewares/              # 🔀 Middlewares Express, incluindo o `tenantMiddleware` para isolamento.
│   ├── 📁 schemas/                  # ✅ Definições de schemas de validação (Zod) para entradas da API.
│   └── router.ts                    # 🛣️ Definição central de todas as rotas da API.
├── 📁 business/                     # 💼 Camada de lógica de negócio, contém a inteligência da aplicação.
├── 📁 entities/                     # 📋 Definições de tipos de domínio (interfaces/classes) para a aplicação.
├── 📁 libs/
│   └── 📁 prisma/
│       └── client.ts                # ⚙️ Configuração e inicialização do Prisma Client, com lógica de multi-schema.
└── 📁 repositories/                 # 📊 Camada de acesso a dados, implementa o Repository Pattern.
    ├── 📁 interface/                # 📜 Interfaces que definem os contratos dos repositórios.
    └── 📁 postgres/                 # 🐘 Implementações concretas dos repositórios para PostgreSQL.
```

---

## 🎛️ Features Avançadas e Implementação

Esta API vai além do básico, oferecendo recursos que são cruciais para aplicações SaaS de nível empresarial.

### 1. **Multi-Schema Headers para Controle de Tenant**
O isolamento de tenant é controlado via headers HTTP, tornando a API flexível e explícita.
- **Schema Principal (CRUD padrão)**:
  ```bash
  -H "x-tenant-schema: public"
  ```
  Este header direciona todas as operações para o schema `public`. Para um tenant específico, o valor seria `tenant_id_do_cliente`.

- **Cross-Schema Joins (dados relacionados)**:
  ```bash
  -H "x-tenant-schema: public" \
  -H "x-join-schema: private"
  ```
  Permite que uma requisição principal opere em `public` mas realize joins ou consultas em `private`, útil para cenários onde dados de diferentes "tipos" de tenants precisam ser correlacionados.

### 2. **Cross-Schema Operations com Prisma**
A arquitetura permite a execução de queries que abrangem múltiplos schemas, um recurso poderoso para relatórios e análises.
```typescript
// Exemplo: Buscar usuários de um schema com seus projetos de outro schema
const usersWithProjects = await crossSchemaUsersRepo.findUsersWithProjects({
  tenantSchema: 'public', // Schema principal para usuários
  joinSchema: 'private'   // Schema para projetos
});
```
Isso é possível através de uma configuração inteligente do Prisma Client e da construção de queries que especificam o schema no nome da tabela (e.g., `public."User"` vs `private."Project"`).

### 3. **Type-Safe Repositories com Interfaces**
O uso de interfaces para os repositórios garante contratos claros e segurança de tipos, facilitando a manutenção e a testabilidade.
```typescript
// Interface para operações CRUD básicas de usuários
interface IUsersRepository {
  create(data: CreateUserInput): Promise<User>;
  findById(id: string): Promise<User | null>;
  findMany(filters?: UserFilters): Promise<User[]>;
}

// Interface para operações cross-schema específicas
interface ICrossSchemaUsersRepository {
  findUsersWithProjects(schemas: SchemaConfig): Promise<UserWithProjects[]>;
}
```
Essa abordagem permite que a camada de negócio dependa de abstrações, não de implementações concretas, tornando o sistema mais flexível a mudanças futuras na tecnologia de persistência.

---

## ⚖️ Design Decisions & Trade-offs

Toda escolha arquitetural envolve trade-offs. Compreender as decisões tomadas e suas implicações é fundamental para a evolução do projeto.

### 🎯 **Schema-Based Multi-Tenancy**

| ✅ **Vantagens**                               | ❌ **Desvantagens**                                  | 🎲 **Alternativas**                               |
| :--------------------------------------------- | :--------------------------------------------------- | :------------------------------------------------ |
| **Isolamento total de dados**: Cada tenant tem seu próprio espaço de nomes, garantindo que os dados de um não sejam acessíveis por outro sem permissão explícita. | **Complexidade de migrations**: Migrações de schema precisam ser aplicadas a todos os schemas de tenant, o que pode ser complexo de orquestrar. | **Row-Level Security (RLS)**: Filtra dados por tenant na camada do banco de dados, mas pode ter impacto na performance. |
| **Performance isolada por tenant**: A carga de um tenant não afeta diretamente a performance de outro, pois as queries são executadas em schemas separados. | **Overhead de conexões**: Pode haver um aumento no número de conexões ativas se cada schema precisar de um pool de conexões dedicado. | **Database per tenant**: Isolamento máximo, mas com alto custo operacional e de infraestrutura. |
| **Backup/restore granular**: É possível fazer backup e restore de schemas individuais, facilitando a gestão de dados por tenant. | **Queries cross-tenant complexas**: Consultas que precisam agregar dados de *todos* os tenants são mais difíceis de implementar e otimizar. | **Single table + tenant_id**: Mais simples de implementar, mas exige RLS ou filtros na aplicação para isolamento, com risco de vazamento de dados. |
| **Compliance/auditoria natural**: A separação física dos dados por schema simplifica a conformidade com regulamentações de privacidade e auditorias. | **Gerenciamento de schemas**: A criação, exclusão e atualização de schemas para novos tenants ou para manutenção exige automação robusta. | **Microservices**: Cada microserviço gerencia um tenant ou um grupo de tenants, com seu próprio banco de dados. |

### 📊 **Repository Pattern**

**Por que escolhemos:**
O Repository Pattern foi adotado para desacoplar a lógica de negócio da camada de persistência de dados.
- ✅ **Abstração limpa do Prisma**: A camada de negócio não precisa conhecer os detalhes de implementação do Prisma, apenas as interfaces do repositório.
- ✅ **Testabilidade com mocks**: Facilita a escrita de testes unitários para a lógica de negócio, pois os repositórios podem ser facilmente mockados.
- ✅ **Suporte a cross-schema**: Permite a criação de repositórios especializados para lidar com operações cross-schema, mantendo a complexidade encapsulada.
- ✅ **Separation of concerns**: Garante que cada camada tenha uma única responsabilidade, melhorando a organização e a manutenibilidade do código.

**Trade-offs:**
- ❌ **Mais código boilerplate**: A criação de interfaces e implementações para cada entidade pode gerar um volume maior de código.
- ❌ **Curva de aprendizado**: Desenvolvedores novos no projeto podem precisar de tempo para entender o padrão e sua implementação.
- ❌ **Overhead de abstração**: Para operações CRUD muito simples, a abstração pode parecer excessiva.

### 🔀 **Middleware Strategy para Resolução de Tenant**

**Implementação:**
A resolução do schema do tenant é feita de forma transparente através de um middleware Express.
```typescript
// O middleware é aplicado globalmente ou em rotas específicas
app.use(tenantMiddleware);

// O contexto do tenant é injetado no objeto de requisição
req.tenantSchema = 'public';
req.joinSchema = 'private';
```

**Benefícios:**
- **Transparência para controllers**: Os controllers e a camada de negócio não precisam se preocupar em extrair o tenant dos headers; o contexto já está disponível.
- **Centralização da lógica tenant**: Toda a lógica de identificação e configuração do tenant é encapsulada em um único local, facilitando a manutenção e a aplicação de regras.
- **Fácil extensão para novos schemas**: Adicionar novos tipos de schemas (e.g., `audit`, `logs`) é simples, exigindo apenas ajustes no middleware e na configuração do Prisma Client.

---

## 📈 Performance & Scale

A performance e a escalabilidade são considerações primárias para qualquer API de nível empresarial.

### **Benchmarks de Referência (Estimativas)**

| Operação          | Latência P95 | Throughput  | Observações                                     |
| :---------------- | :----------- | :---------- | :---------------------------------------------- |
| CRUD Simples      | ~8ms         | 1,200 req/s | Operações básicas em um único schema.           |
| Cross-Schema Join | ~25ms        | 450 req/s   | Queries envolvendo dois schemas.                |
| Bulk Operations   | ~80ms        | 180 req/s   | Operações em lote (e.g., 100 registros).        |

*Nota: Estes benchmarks são estimativas e podem variar significativamente dependendo da infraestrutura, volume de dados e complexidade das queries.*

### **Otimizações Implementadas**

Para garantir alta performance e escalabilidade, diversas otimizações foram incorporadas:
- 🔄 **Connection Pooling**: Utilização de pools de conexão dedicados por schema ativo para minimizar o overhead de estabelecimento de novas conexões com o banco de dados.
- 📊 **Query Optimization**: Implementação de índices estratégicos por tenant e análise de planos de execução de queries para garantir eficiência.
- 🧠 **Smart Caching**: Cache de metadados de schema em memória para evitar consultas repetitivas ao banco de dados para informações de configuração de tenant.
- ⚡ **Lazy Loading**: Carregamento sob demanda de relacionamentos entre entidades para evitar a busca de dados desnecessários.

### **Limites Recomendados**

Para manter a performance e a estabilidade, é importante observar os seguintes limites:
- 🎯 **Schemas ativos**: Recomenda-se um máximo de 50 schemas ativos simultaneamente para evitar sobrecarga no pool de conexões e no gerenciamento de recursos.
- 📊 **Cross-schema frequency**: Queries cross-schema devem representar menos de 30% do total de queries para evitar gargalos de performance.
- 💾 **Schema size**: Manter o tamanho de cada schema abaixo de 10GB para performance ótima em operações de backup, restore e queries.

---

## 🚢 Production Deploy

Preparar a API para produção envolve automação, configuração de ambiente e uma estratégia de migração robusta.

### **Docker Setup**
Um `Dockerfile` otimizado é fornecido para construir imagens de produção leves e eficientes.

```dockerfile
FROM node:18-alpine
WORKDIR /app

# Instalação de dependências de produção
COPY package*.json ./
RUN npm ci --only=production

# Copia o código da aplicação
COPY . .
# Gera o Prisma Client para o ambiente de produção
RUN npx prisma generate
# Compila o código TypeScript para JavaScript
RUN npm run build

# Expõe a porta da API
EXPOSE 3000
# Comando para iniciar a aplicação em produção
CMD ["npm", "start"]
```

### **Environment Config**
Configurações de ambiente específicas para produção são cruciais para segurança, performance e monitoramento.

```bash
# Configurações gerais de produção
NODE_ENV=production
PORT=3000

# Configurações de banco de dados (com connection pooling)
# É vital usar URLs de conexão separadas para cada schema principal,
# com limites de conexão ajustados para o ambiente de produção.
DATABASE_URL_PUBLIC="postgresql://user:pass@db-host:5432/prod_db?schema=public&connection_limit=20"
DATABASE_URL_PRIVATE="postgresql://user:pass@db-host:5432/prod_db?schema=private&connection_limit=20"

# Configurações de monitoramento e logs
LOG_LEVEL=warn # Nível de log para produção (e.g., warn, error)
ENABLE_METRICS=true # Habilita a coleta de métricas para monitoramento
```

### **Migration Strategy**
Uma estratégia de migração bem definida é essencial para atualizações de schema sem downtime.

```bash
# 1. Backup dos schemas atuais
# Sempre faça backup antes de aplicar migrações em produção.
pg_dump --schema-only prod_db > backup_schemas.sql

# 2. Deploy das migrações do Prisma
# Aplica as migrações pendentes ao banco de dados.
npx prisma migrate deploy

# 3. Verificação da integridade do schema
# Um script de verificação pode ser implementado para garantir que todos os schemas
# dos tenants foram atualizados corretamente.
npm run verify:schemas

# 4. Health check da API
# Verifica se a API está respondendo corretamente após o deploy.
curl http://localhost:3000/health
```

---

## ⚠️ Limitações & Cenários de Uso

É importante entender quando esta arquitetura é mais adequada e quando outras abordagens podem ser mais eficientes.

### **Quando NÃO usar esta arquitetura**

Esta arquitetura pode não ser a melhor escolha nos seguintes cenários:
- ❌ **Mais de 100 schemas ativos**: O gerenciamento de um número muito grande de schemas pode introduzir complexidade operacional e sobrecarga de recursos no banco de dados.
  → *Considerar **database sharding** ou **database-per-tenant** para isolamento em larga escala.*
- ❌ **Queries cross-schema > 50%**: Se a maioria das suas queries precisa acessar dados de múltiplos schemas, o overhead de joins e a complexidade de gerenciamento podem se tornar proibitivos.
  → *Considerar **data denormalization** ou uma arquitetura de **shared tables** com `tenant_id`.*
- ❌ **Schemas com estruturas muito diferentes**: Se cada tenant tiver um schema com um modelo de dados drasticamente diferente, a manutenção do `schema.prisma` principal e das migrações se tornará um desafio.
  → *Considerar uma arquitetura de **microservices**, onde cada serviço pode ter seu próprio banco de dados e modelo de dados.*
- ❌ **Necessidade de queries cross-tenant frequentes**: Para cenários onde é comum e performático consultar dados de *todos* os tenants simultaneamente (e.g., um dashboard global de administração), o isolamento por schema pode dificultar.
  → *Considerar **shared tables + RLS** ou uma camada de agregação de dados separada.*

### **Cenários Ideais**

Esta arquitetura brilha em:
- ✅ **B2B SaaS com isolamento crítico**: Empresas que precisam garantir que os dados de seus clientes estejam completamente separados.
- ✅ **Compliance requirements (SOC2, GDPR)**: Facilita a demonstração de conformidade com regulamentações que exigem forte isolamento de dados.
- ✅ **Tenants com diferentes data lifecycle**: Permite gerenciar ciclos de vida de dados (backup, restore, arquivamento) de forma independente para cada tenant.
- ✅ **Necessidade de backup granular**: Possibilita a realização de backups e restores específicos para um único tenant sem afetar os outros.

---

## 🛠️ API Examples

Demonstrações de como interagir com a API para operações básicas e cross-schema.

### **Operações Básicas**

```bash
# 📝 Criar usuário no schema 'public'
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -H "x-tenant-schema: public" \
  -d '{"name": "Maria Silva", "email": "maria@empresa.com"}'

# 📋 Listar usuários do schema 'public' com paginação
curl -X GET "http://localhost:3000/users?limit=10&offset=0" \
  -H "x-tenant-schema: public"

# 🔍 Buscar usuário por ID no schema 'public'
curl -X GET http://localhost:3000/users/1a1b1c1d-0001-0000-0000-000000000001 \
  -H "x-tenant-schema: public"
```

### **Cross-Schema Operations**

```bash
# 🔗 Buscar usuários com seus projetos, realizando um join entre 'public' e 'private'
curl -X GET http://localhost:3000/users-with-projects \
  -H "x-tenant-schema: public" \
  -H "x-join-schema: private"

# 📊 Exemplo de endpoint para analytics cross-schema
curl -X GET http://localhost:3000/analytics/user-project-stats \
  -H "x-tenant-schema: public" \
  -H "x-join-schema: private"
```

### **Dados de Exemplo (SQL)**

Para popular seu banco de dados e testar as operações:

```sql
-- 👥 Inserir usuários no schema 'public'
INSERT INTO public.users (id, name, email, created_at) VALUES
('1a1b1c1d-0001-0000-0000-000000000001', 'Matheus Santos', 'matheus@empresa.com', NOW()),
('1a1b1c1d-0002-0000-0000-000000000002', 'João Silva', 'joao@empresa.com', NOW()),
('1a1b1c1d-0003-0000-0000-000000000003', 'Maria Oliveira', 'maria@empresa.com', NOW());

-- 📋 Inserir projetos no schema 'private', associados aos usuários do schema 'public'
INSERT INTO private.projects (id, name, "userId", status, created_at) VALUES
('proj_001', 'Sistema de Gestão', '1a1b1c1d-0001-0000-0000-000000000001', 'active', NOW()),
('proj_002', 'API Gateway', '1a1b1c1d-0002-0000-0000-000000000002', 'active', NOW()),
('proj_003', 'Dashboard Analytics', '1a1b1c1d-0001-0000-0000-000000000001', 'completed', NOW()),
('proj_004', 'Mobile App', '1a1b1c1d-0003-0000-0000-000000000003', 'planning', NOW());
```

---

## 🤝 Contribuição

Sua contribuição é muito bem-vinda! Ajude a melhorar este projeto.

### **Como Contribuir**
1. 🍴 Faça um fork do projeto.
2. 🌿 Crie uma nova branch para sua feature (`git checkout -b feature/amazing-feature`).
3. ✅ Certifique-se de que todos os testes estão passando (`npm test`).
4. 💾 Faça commit de suas mudanças (`git commit -m 'feat: add amazing feature'`).
5. 📤 Faça push para a branch (`git push origin feature/amazing-feature`).
6. 🔄 Abra um Pull Request detalhado.

### **Development Guidelines**
Para manter a qualidade e a consistência do código:
- 📏 **Padrões de Código**: Siga os padrões definidos por ESLint e Prettier.
- ✅ **Cobertura de Testes**: Mantenha a cobertura de testes acima de 80%.
- 📚 **Documentação**: Documente APIs e funções com JSDoc.
- 🏷️ **Conventional Commits**: Utilize o padrão Conventional Commits para mensagens de commit.
- 🔍 **Code Review**: Todas as mudanças devem passar por code review.

### **Roadmap**
Funcionalidades e melhorias planejadas para o futuro:
- [ ] 🔄 **Schema migration automation**: Ferramentas para automatizar a aplicação de migrações em múltiplos schemas de tenant.
- [ ] 📊 **Built-in monitoring/metrics**: Integração com sistemas de monitoramento e coleta de métricas.
- [ ] 🔐 **Advanced RBAC per schema**: Implementação de controle de acesso baseado em função (RBAC) granular por schema.
- [ ] 🚀 **Performance optimization toolkit**: Ferramentas e guias para otimização de performance em cenários de alta carga.
- [ ] 📚 **Schema versioning system**: Sistema para gerenciar diferentes versões de schema para tenants.

---

## 📄 License

Este projeto está sob a licença MIT. Consulte o arquivo [LICENSE](LICENSE) para mais detalhes.

---

**⭐ Se este projeto foi útil para você, por favor, considere dar uma estrela no GitHub!**

**🤝 Problemas, sugestões ou dúvidas? Sinta-se à vontade para abrir uma [issue](https://github.com/MatheusConstantino/multi-schema-prisma-api/issues).**
