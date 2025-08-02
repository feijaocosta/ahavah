# Devocional - Aplicativo PWA de Leitura Bíblica

Um aplicativo PWA mobile para devocional e leitura bíblica em comunidade, desenvolvido com React, TypeScript, Tailwind CSS v4 e Supabase.

## 🚀 Funcionalidades

- **Sistema de Autenticação**: Login com email/senha e login social (Google, Facebook, GitHub)
- **Comunidade de Leitura**: Participe ou crie grupos de leitura bíblica
- **Progresso de Leitura**: Acompanhe seu progresso diário com indicadores visuais
- **Comentários da Comunidade**: Compartilhe reflexões e leia comentários de outros participantes
- **Interface Responsiva**: Otimizada para dispositivos móveis
- **PWA**: Instalável como aplicativo nativo

## 🛠️ Tecnologias Utilizadas

- **Frontend**: React 18, TypeScript, Tailwind CSS v4
- **Backend**: Supabase (Database, Auth, Edge Functions)
- **UI Components**: Radix UI, Lucide React
- **Build Tool**: Vite
- **Estilização**: Tailwind CSS v4 com design system customizado

## 📋 Pré-requisitos

- Node.js 18+ 
- npm ou yarn
- Conta no Supabase

## 🔧 Instalação e Configuração

### 1. Clone o repositório
```bash
git clone <url-do-repositorio>
cd devocional-app
```

### 2. Instale as dependências
```bash
npm install
```

### 3. Configuração do Supabase

1. Crie um projeto no [Supabase](https://supabase.com)
2. Copie as credenciais do projeto
3. Crie o arquivo `/utils/supabase/info.tsx`:

```typescript
export const projectId = 'seu-project-id';
export const publicAnonKey = 'sua-public-anon-key';
```

### 4. Configuração das Edge Functions (Opcional)

Se você quiser usar as funcionalidades completas do backend:

1. Instale o Supabase CLI
2. Configure as Edge Functions no diretório `/supabase/functions/server/`
3. Deploy das functions:
```bash
supabase functions deploy server
```

### 5. Configuração do Login Social (Opcional)

Para usar login social, configure os provedores no painel do Supabase:
- **Google**: https://supabase.com/docs/guides/auth/social-login/auth-google
- **Facebook**: https://supabase.com/docs/guides/auth/social-login/auth-facebook
- **GitHub**: https://supabase.com/docs/guides/auth/social-login/auth-github

### 6. Execute o projeto
```bash
npm run dev
```

O aplicativo estará disponível em `http://localhost:5173`

## 📱 Como Usar

### 1. Tela de Convite
- Aceite um convite para participar de um grupo existente
- Ou crie um novo grupo de leitura

### 2. Autenticação
- Faça login com email/senha ou use login social
- Crie uma nova conta se necessário

### 3. Leitura Diária
- Navegue pelos dias do plano de leitura
- Leia as passagens bíblicas e reflexões
- Marque os dias como concluídos
- Abra as passagens na Bíblia online

### 4. Comunidade
- Compartilhe suas reflexões
- Leia comentários de outros participantes
- Interaja com a comunidade

## 🎨 Personalização

O projeto usa um design system baseado em Tailwind CSS v4 com variáveis CSS customizadas. Para personalizar:

1. Edite as variáveis em `/styles/globals.css`
2. Modifique os componentes UI em `/components/ui/`
3. Ajuste as cores e temas conforme necessário

## 🔒 Segurança

- Autenticação gerenciada pelo Supabase
- Tokens de acesso seguros
- Validação de dados no backend
- Proteção contra acesso não autorizado

## 📝 Estrutura do Projeto

```
├── components/
│   ├── ui/                 # Componentes UI reutilizáveis
│   ├── AuthScreen.tsx      # Tela de autenticação
│   ├── ReadingScreen.tsx   # Tela principal de leitura
│   └── ...
├── services/
│   └── api.ts             # Serviços de API
├── styles/
│   └── globals.css        # Estilos globais e design system
├── supabase/
│   └── functions/         # Edge Functions do Supabase
└── utils/
    └── supabase/          # Configurações do Supabase
```

## 🚀 Deploy

### Vercel (Recomendado)
1. Conecte seu repositório no Vercel
2. Configure as variáveis de ambiente
3. Deploy automático

### Netlify
1. Conecte seu repositório no Netlify
2. Configure as variáveis de ambiente
3. Deploy automático

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## ⚠️ Notas Importantes

- Este projeto é destinado para fins educacionais e de demonstração
- Não coleta dados pessoais sensíveis
- Para uso em produção, implemente medidas adicionais de segurança
- Configure adequadamente as políticas de CORS e autenticação do Supabase

## 🆘 Problemas Comuns

### Layout deformado
1. Verifique se todas as dependências foram instaladas
2. Certifique-se de que o arquivo `globals.css` está sendo importado
3. Verifique se o Tailwind CSS está configurado corretamente

### Erros de autenticação
1. Verifique as credenciais do Supabase
2. Configure corretamente os provedores de login social
3. Certifique-se de que as URLs de callback estão configuradas

### Componentes não aparecem
1. Verifique se todos os componentes UI estão implementados
2. Verifique as importações dos componentes
3. Certifique-se de que o Radix UI está instalado corretamente
```

## 📞 Suporte

Para dúvidas ou problemas, abra uma issue no repositório.