# Configuração do Banco de Dados Supabase

Este documento explica como configurar corretamente o projeto com Supabase para que todas as funcionalidades funcionem perfeitamente.

## 1. Configuração das Credenciais

### Passo 1: Configurar as credenciais no arquivo `utils/supabase/info.tsx`

```typescript
// Substitua pelos valores do seu projeto Supabase
export const projectId = "seu-project-id-aqui";
export const publicAnonKey = "sua-anon-key-aqui";
```

**Como encontrar essas informações:**
1. Acesse o [Supabase Dashboard](https://supabase.com/dashboard)
2. Selecione seu projeto
3. Vá para Settings > API
4. Copie o `Project URL` (remova o `https://` e `.supabase.co` para obter o projectId)
5. Copie a `anon/public` key

## 2. Configuração do Edge Function

### Passo 1: Configure as variáveis de ambiente no Supabase

No dashboard do Supabase, vá para Settings > Edge Functions e configure:

```
SUPABASE_URL=https://seu-project-id.supabase.co
SUPABASE_ANON_KEY=sua-anon-key
SUPABASE_SERVICE_ROLE_KEY=sua-service-role-key
```

**IMPORTANTE:** Nunca exponha a `SERVICE_ROLE_KEY` no frontend!

### Passo 2: Deploy do Edge Function

Execute no terminal (depois de instalar a Supabase CLI):

```bash
supabase functions deploy server
```

## 3. Configuração da Autenticação

### Autenticação Social (Opcional)

Para habilitar login com Google, Facebook ou GitHub:

1. No dashboard do Supabase, vá para Authentication > Providers
2. Configure cada provedor seguindo as instruções:
   - **Google**: https://supabase.com/docs/guides/auth/social-login/auth-google
   - **Facebook**: https://supabase.com/docs/guides/auth/social-login/auth-facebook
   - **GitHub**: https://supabase.com/docs/guides/auth/social-login/auth-github

### Configuração de Email

Para funcionalidades de recuperação de senha:

1. Vá para Settings > Auth
2. Configure um provedor de email (SMTP)
3. Defina os templates de email personalizados

## 4. Estrutura do Banco de Dados

O sistema usa um modelo híbrido:
- **Autenticação**: Tabelas nativas do Supabase (auth.users)
- **Dados da aplicação**: Sistema Key-Value usando a tabela `kv_store_eac3c367`

### Estrutura da tabela KV Store

A tabela `kv_store_eac3c367` já existe no Supabase e tem a estrutura:
- `key` (text): Chave única para identificar o registro
- `value` (jsonb): Dados em formato JSON
- `created_at` (timestamp): Data de criação
- `updated_at` (timestamp): Data de atualização

### Tipos de dados armazenados:

1. **Perfis de usuário**: `user:{user_id}`
2. **Grupos de leitura**: `group:{group_id}`
3. **Progresso do usuário**: `progress:{user_id}:{group_id}`
4. **Comentários**: `comments:{group_id}:{day}`

## 5. Testando a Configuração

### Verificar se o Edge Function está funcionando:

```bash
curl https://seu-project-id.supabase.co/functions/v1/make-server-eac3c367/groups/default
```

### Verificar autenticação:

1. Tente criar uma conta no app
2. Faça login
3. Verifique se os dados aparecem na tabela `kv_store_eac3c367`

## 6. Troubleshooting

### Erro: "Failed to get group data"
- Verifique se o Edge Function foi deployado corretamente
- Confirme as variáveis de ambiente no Supabase
- Verifique os logs do Edge Function

### Erro: "Unauthorized" 
- Confirme que a ANON_KEY está correta
- Verifique se o usuário está autenticado

### Erro: "Provider is not enabled"
- Configure os provedores de autenticação social no dashboard
- Siga as instruções específicas de cada provedor

### Logs do Edge Function
Para ver logs em tempo real:
```bash
supabase functions logs server
```

## 7. Próximos Passos

Após a configuração:

1. ✅ Teste todas as funcionalidades de autenticação
2. ✅ Verifique se os dados estão sendo salvos corretamente
3. ✅ Teste a funcionalidade de comentários
4. ✅ Configure a recuperação de senha
5. ✅ Teste em diferentes dispositivos (responsividade)

## 8. Segurança

- **NUNCA** exponha a `SERVICE_ROLE_KEY` no frontend
- Use Row Level Security (RLS) se necessário
- Configure CORS adequadamente
- Monitore o uso das APIs

---

**Precisa de ajuda?** Verifique a [documentação oficial do Supabase](https://supabase.com/docs) ou entre em contato com o suporte.