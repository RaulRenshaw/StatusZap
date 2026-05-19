# Testing Playbook (StatusZap)

## Objetivo

Validar ponta a ponta os fluxos críticos de produto e monetização antes de subir para produção.

## Pré-requisitos

1. Frontend publicado (Vercel) com `VITE_API_URL` apontando para a API correta.
2. Backend publicado (Railway/Render/VPS) com HTTPS e webhook público.
3. Banco PostgreSQL ativo.
4. Variáveis do Mercado Pago configuradas no backend:
   - `MP_ENABLED=true`
   - `MP_ACCESS_TOKEN`
   - `MP_PUBLIC_KEY`
   - `MP_WEBHOOK_SECRET`
   - `MP_BACK_URL` (URL da página de assinatura no frontend)
   - `MP_NOTIFICATION_URL` (URL pública do webhook)

## Checklist Operacional

- [ ] `GET /actuator/health` retorna `UP`
- [ ] `GET /actuator/health/readiness` retorna `UP`
- [ ] Frontend abre sem erro de console
- [ ] Cadastro e login funcionando
- [ ] Criação de OS funcionando
- [ ] Link público de rastreio acessível
- [ ] Uso (usage) aumenta a cada OS criada
- [ ] Banner/avisos de limite aparecem em 70% e 90%
- [ ] Bloqueio da 21ª OS abre modal de upgrade
- [ ] Botão de upgrade abre checkout do Mercado Pago
- [ ] Retorno do checkout volta para a tela de assinatura
- [ ] Webhook recebido e usuário promovido para premium após pagamento aprovado

## Roteiro de Homologação (E2E)

1. Criar conta nova.
2. Confirmar onboarding guiado (dashboard vazio e CTA para primeira OS).
3. Criar a primeira OS e validar CTA de WhatsApp.
4. Criar OS até atingir 70% e validar mensagem de aviso.
5. Criar OS até 90% e validar mensagem de escassez.
6. Tentar criar a 21ª OS e validar modal de conversão.
7. Clicar em assinar e concluir pagamento no Mercado Pago (PIX e cartão em testes separados).
8. Voltar ao app após pagamento e aguardar reconciliação.
9. Validar:
   - plano do usuário = premium
   - limite removido
   - novas OS podem ser criadas normalmente
10. Acessar link público e confirmar comportamento de branding conforme plano.

## Matriz de Testes de Pagamento

### Cenário A: PIX (via checkout do Mercado Pago)

- Esperado: checkout abre, pagamento aprovado, webhook processado, premium ativado.

### Cenário B: Cartão (via checkout do Mercado Pago)

- Esperado: checkout abre, pagamento aprovado, webhook processado, premium ativado.

### Cenário C: Pagamento pendente/recusado

- Esperado: usuário continua free, status refletido na assinatura, sem quebra de fluxo.

## Verificação de Webhook

1. Validar que `MP_NOTIFICATION_URL` está pública e acessível.
2. Conferir logs do backend na hora do pagamento.
3. Confirmar que eventos duplicados não geram efeitos duplicados (idempotência).
4. Confirmar que assinatura inválida é rejeitada.

## Troubleshooting Rápido

### Usuário pagou e não virou premium

- Verificar logs do webhook.
- Verificar `MP_WEBHOOK_SECRET`.
- Verificar se o evento recebido contém `payment` e `external_reference`.
- Verificar se `external_reference` bate com assinatura salva.

### Checkout não abre

- Verificar `MP_ACCESS_TOKEN`.
- Verificar `MP_BACK_URL`.
- Verificar resposta da API em `/api/subscriptions/checkout`.

### Erro CORS no frontend

- Verificar `FRONT_URL` e `API_URL` no backend.

