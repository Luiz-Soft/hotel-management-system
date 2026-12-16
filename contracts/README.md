# Contratos da API

A fonte de verdade é [openapi.json](openapi.json), em OpenAPI 3.1.1. O contrato cobre os fluxos definidos em [application-flows.md](../docs/application-flows.md). [api.d.ts](api.d.ts) contém os tipos TypeScript gerados para o React.

**Status: contrato de projeto, ainda não implementado.** Hoje o backend expõe somente o CRUD de hotéis em `/hotels`, com repositório em memória e sem o formato, a autenticação ou o prefixo definidos aqui. A presença do schema Prisma não torna esse CRUD persistente. O frontend pode usar exemplos e mocks baseados neste contrato; chamadas reais a `/api/v1` dependem da implementação correspondente.

## Instalar e validar

Use Node.js 22.13 ou superior; `.nvmrc` seleciona Node 24. Os comandos abaixo partem da raiz do repositório:

```sh
cd contracts
nvm use
npm ci
npm run check
```

Depois de alterar a especificação:

```sh
npm run generate
npm run check
```

O check valida referências, operações e exemplos OpenAPI, detecta tipos gerados desatualizados e compila os [exemplos de requisições](examples/requests.ts). Ele não verifica endpoints que ainda não existem nem as garantias transacionais do futuro backend. Não edite `api.d.ts` manualmente.

O pacote é privado e contém somente tipos e o documento OpenAPI. Não adiciona dependências de execução ao React. A geração usa [openapi-typescript](https://openapi-ts.dev/cli); a validação usa [Redocly CLI](https://redocly.com/docs/cli/commands/lint).

## Integração com as páginas

Todos os caminhos da tabela usam a base planejada `/api/v1`.

| Página ou componente | Método e caminho | Uso |
| --- | --- | --- |
| Header e Login modal | `GET /session` | Obter usuário atual e token CSRF; usuário anônimo também recebe 200 |
| Login modal | `POST /session` | Entrar com e-mail e senha, sem perder a seleção |
| Header | `DELETE /session` | Invalidar a sessão; 204 sem corpo |
| Home → Hotel list | `GET /hotels` | Buscar por destination, checkIn, checkOut e guests |
| Room List | `GET /hotels/{hotelId}` | Exibir dados da propriedade |
| Room List | `GET /hotels/{hotelId}/rooms` | Buscar quartos específicos disponíveis e preços indicativos |
| Room checkout/payment | `POST /reservations` | Segurar o quarto e obter cotação autoritativa |
| Room checkout/payment | `POST /reservations/{reservationId}/payments` | Aceitar a cotação e iniciar pagamento hospedado |
| Room checkout/payment | `GET /payments/{paymentId}` | Aguardar criação do checkout ou resultado do pagamento |
| Room checkout/payment e Manage reservations | `GET /reservations/{reservationId}` | Consultar o resultado final da reserva e de reembolsos |
| Manage reservations | `GET /reservations` | Listar somente reservas do usuário autenticado |
| Manage reservations | `GET /reservations/{reservationId}/cancellation-quote` | Revisar taxa, reembolso e validade das condições |
| Manage reservations | `POST /reservations/{reservationId}/cancellations` | Confirmar as condições e cancelar |
| Operação da equipe | `POST /reservations/{reservationId}/check-in` | Registrar check-in com acesso restrito ao hotel |

Check-in continua fora dos quatro fluxos de navegação do hóspede. Esse endpoint permite a futura operação da equipe sem criar uma página adicional para o hóspede.

## Convenções de dados

- JSON com campos em `camelCase`. IDs são strings opacas; os exemplos não exigem UUID. Apenas `Idempotency-Key` é um UUID criado pelo cliente.
- Uma reserva corresponde a um quarto específico em um hotel. `guests` conta todos os ocupantes, incluindo crianças. Tarifas por idade e reservas com vários quartos ficam fora da v1.
- Datas da estadia são datas civis `YYYY-MM-DD` no fuso IANA obrigatório do hotel. A ocupação usa `[checkIn, checkOut)`; saída em um dia permite nova entrada nesse mesmo dia. O servidor rejeita datas impossíveis, saída não posterior e capacidade excedida. No hotel selecionado, rejeita entrada passada no fuso local; na busca geral, exclui as propriedades onde a entrada já passou localmente e mantém candidatas válidas em outros fusos.
- `nights` conta noites de calendário, inclusive em mudanças de horário de verão. Não calcule noites dividindo milissegundos por 24 horas; não passe datas de estadia por `toISOString()`.
- Instantes como `holdExpiresAt`, `expiresAt` e `createdAt` são timestamps UTC com `Z`. No instante `now >= expiresAt`, a validade acabou.
- Dinheiro usa `{ amount, currency }`, com inteiro em unidades menores da moeda. Em EUR, 26400 significa 264,00 EUR. Use o expoente da moeda; não suponha sempre duas casas decimais.
- `PriceBreakdown.subtotal` soma as diárias; `total = subtotal + taxes`. O total inclui todos os encargos obrigatórios, na mesma moeda. O React exibe os valores calculados pelo servidor.
- Busca de hotel retorna o menor total da estadia em `startingAt`. Busca de quartos retorna a decomposição inteira. Nenhuma busca garante disponibilidade nem congela preço.
- Listagens usam `items` e `pagination`, com `page` iniciando em 1 e `pageSize` entre 1 e 100, padrão 20. Resultado vazio: `items: []`, `totalItems: 0`, `totalPages: 0`. Página além da última também retorna 200 com `items: []`.
- Campo opcional pode ser omitido; `null` só é aceito quando o schema permitir. Corpos de requisição rejeitam campos desconhecidos. O cliente nunca envia dono, preço, status ou URL de retorno do pagamento.
- Os exemplos têm datas e políticas ilustrativas. O prazo de 15 minutos e a tarifa dos exemplos não estabelecem regras comerciais.

## Sessão e acesso no React

O transporte adotado é sessão de servidor em cookie `__Host-hotel_session`, com `HttpOnly; Secure; SameSite=Lax; Path=/` e sem `Domain`. A biblioteca de autenticação e a forma de provisionar contas ainda não estão escolhidas.

1. Ao abrir a aplicação, chame `GET /session` com `credentials: 'include'`. Guarde o `csrfToken` em memória. O servidor cria sessão anônima se necessário; `user: null` representa usuário desconectado.
2. Envie `X-CSRF-Token` e o cookie nas mutações, inclusive login. O backend valida o token vinculado à sessão e a origem aprovada. Login bem-sucedido rotaciona cookie e token; substitua o token em memória.
3. Sessões protegidas exigem usuário autenticado, mesmo que exista cookie anônimo. Um 401 abre o modal e preserva hotel, quarto, datas, hóspedes e página de origem.
4. Logout só termina depois do 204 do servidor. Então remova dados privados do cache, usuário e token; obtenha novo bootstrap quando necessário. Sessão ausente ou expirada também retorna 204. Em erro de logout, mantenha o estado e ofereça retry.
5. Todas as respostas de sessão, reserva, pagamento, cancelamento e erros privados usam `Cache-Control: no-store`. Nenhuma URL de checkout deve ser salva em logs ou caches públicos.
6. Prefira chamadas na mesma origem. No desenvolvimento React, configure proxy de `/api` para o backend; o cookie exige contexto seguro, inclusive a exceção de localhost oferecida pelo navegador. Em origens distintas, configure CORS com a origem exata, credenciais e os headers `X-CSRF-Token` e `Idempotency-Key`; exponha `Location` e `Retry-After`. Não use origem curinga com credenciais.

O backend filtra a listagem de reservas pelo dono da sessão. Leitura de reserva por ID também permite equipe vinculada ao hotel. Pagamento e cancelamento pertencem ao dono. Check-in pertence à equipe do hotel; tentativa de hóspede retorna 403. Recurso ausente, de outro hóspede ou de hotel sem acesso retorna 404. `role`, `hotelIds` e `actions` ajudam a renderizar a interface, mas toda autorização é refeita no servidor.

## Checkout e estados

1. Preserve a seleção durante o login. Depois de obter os dados do hóspede, envie `POST /reservations` com uma nova chave de idempotência para esta tentativa.
2. O servidor cria o hold sem sobreposição, revalida o preço e retorna `HELD`, `quote` e `holdExpiresAt`. Mostre a cotação e a política recebidas; um preço diferente da busca precisa de aceitação explícita.
3. Após o usuário aceitar, envie `acceptedQuoteId` para criar o pagamento, com outra chave, própria dessa operação. O servidor congela a cotação durante o hold; uma reserva vencida exige nova reserva e nova aceitação.
4. A criação do pagamento retorna 201; uma tentativa ativa já existente pode retornar 200. Ambas retornam o pagamento canônico. Se `checkoutUrl` for `null` e o estado for `PENDING`, consulte `GET /payments/{paymentId}` até a URL ficar disponível ou o estado terminar.
5. Abra a URL HTTPS de checkout hospedado. Dados de cartão ficam com o provedor. Ao retornar, consulte a reserva; parâmetros da URL e o redirecionamento do provedor não comprovam pagamento.
6. Consulte o estado enquanto houver processamento pendente, respeitando `Retry-After` quando presente e usando 3 segundos como intervalo inicial quando ausente. Pause em logout/desmontagem; reduza a frequência em aba oculta e aplique backoff em falhas.
7. Mostre confirmação somente em `CONFIRMED`. Em expiração ou falha terminal, solicite nova seleção/reserva; em erro de rede, repita a mesma operação com a mesma chave.

| Estado da reserva | Transições permitidas | Inventário |
| --- | --- | --- |
| `HELD` | `PAYMENT_PENDING`, `CANCELLED`, `EXPIRED` | Retido até o prazo |
| `PAYMENT_PENDING` | `CONFIRMED`, `FAILED`, `CANCELLED`, `EXPIRED` | Retido até o prazo |
| `CONFIRMED` | `CANCELLED`, quando a política permitir | Ocupado para as datas |
| `CANCELLED`, `EXPIRED`, `FAILED` | Nenhuma reativação | Liberado |

A transição para `CONFIRMED` exige pagamento verificado, hold ainda válido e atualização atômica. `FAILED` representa falha de pagamento verificada que libera o quarto. `payment: null` representa pagamento ainda não iniciado; os estados de pagamento são `PENDING`, `SUCCEEDED`, `FAILED` e `EXPIRED`.

Um pagamento recebido tarde pode ficar `SUCCEEDED` enquanto a reserva permanece `EXPIRED` ou `CANCELLED`; o servidor reconcilia e reembolsa integralmente com motivo `LATE_PAYMENT`. Nunca readquira automaticamente um quarto já liberado.

`checkIn.status` é independente: `NOT_CHECKED_IN → CHECKED_IN`. Requer reserva confirmada, pagamento bem-sucedido e equipe do hotel. A janela é `[checkIn às checkInLocalTime, checkOut às checkOutLocalTime)` no fuso salvo da propriedade. Uma segunda chamada retorna o mesmo check-in. Antecipação excepcional e auto check-in ficam fora da v1.

`actions.canPay`, `canCancel` e `canCheckIn` são calculados para o usuário atual e podem vencer entre leitura e clique. Trate o resultado da mutação como definitivo.

## Cancelamento e reembolso

Em Manage reservations, obtenha as condições em `GET /reservations/{id}/cancellation-quote`. Mostre `fee`, `refund` e `expiresAt`; só depois de confirmar envie `acceptedCancellationQuoteId`.

O servidor verifica a versão da reserva e as condições dentro da transação. Condições vencidas ou alteradas produzem 409; busque outra cotação e peça nova confirmação. Hold ou pagamento pendente sem valor liquidado tem taxa e reembolso zero; uma cobrança posterior é reembolsada integralmente.

Cancelar libera o quarto e retorna `CANCELLED` mesmo se o provedor de reembolso estiver indisponível. Exiba o estado de `refund` separadamente: `PENDING`, `SUCCEEDED` ou `FAILED`. Um reembolso com falha permanece visível e será reconciliado pelo backend; o frontend não recria cancelamentos para tentar reembolsar. Repetir cancelamento já aplicado retorna 200 sem nova cobrança ou devolução.

## Idempotência, concorrência e falhas

Todas as mutações de reserva, pagamento, cancelamento e check-in exigem `Idempotency-Key`. Gere uma vez com `crypto.randomUUID()`, antes da primeira chamada, e preserve durante tentativas da mesma operação.

A chave é vinculada a conta autenticada, método e caminho; o servidor compara o payload normalizado e retém o resultado por pelo menos 24 horas. Mesma chave com outro payload retorna 409 `IDEMPOTENCY_CONFLICT`; operação ainda em andamento retorna 409 `REQUEST_IN_PROGRESS` com `Retry-After`. Após o prazo de retenção, consulte os recursos antes de tentar novamente. Não reutilize chaves entre operações.

O replay retorna o status HTTP e o corpo originais. Eles podem estar desatualizados: consulte a reserva ou o pagamento para obter o estado atual. O servidor verifica autenticação e autorização antes de servir qualquer replay.

A persistência precisa impedir sobreposições mesmo em processos concorrentes. Consulte e altere hold, pagamento e reserva em transações; não dependa apenas de um teste de disponibilidade no serviço ou de uma limpeza agendada. Grave a tentativa canônica antes de chamar o provedor. Se o provedor puder ter aceitado uma chamada que perdeu a resposta, retorne/mantenha `PENDING` e reconcilie com a mesma chave no provedor.

Os webhooks são integração interna do backend: verificar assinatura sobre o corpo original, deduplicar eventos e aplicar transições válidas de modo idempotente. Como o provedor está aberto, a v1 não inventa um payload genérico de webhook nem oferece endpoint para o React marcar pagamento como concluído.

Erros JSON usam `{ code, message, requestId, details }`. A interface decide por `code` e mantém fallback para novos códigos; `message` é texto seguro para exibição. `details` é uma lista, possivelmente vazia, com `field` e `message`.

| HTTP / código | Tratamento esperado |
| --- | --- |
| 400 `VALIDATION_ERROR` | Mostrar erros nos campos; corrigir antes de reenviar |
| 401 `UNAUTHENTICATED` | Abrir login e preservar contexto |
| 401 `INVALID_CREDENTIALS` | Erro inline no modal, sem revelar existência da conta |
| 403 `CSRF_INVALID` | Atualizar bootstrap da sessão; repetir com a mesma chave se o usuário continuar autenticado |
| 403 `FORBIDDEN` / 404 `NOT_FOUND` | Mostrar indisponibilidade/acesso e remover ações sem permissão |
| 409 `ROOM_UNAVAILABLE` | Atualizar Room List e pedir outra seleção |
| 409 `HOLD_EXPIRED` | Criar nova reserva e revisar a nova cotação |
| 409 `QUOTE_NOT_ACCEPTED` | Recarregar a cotação e exigir aceitação |
| 409 `CANCELLATION_QUOTE_EXPIRED` / `CANCELLATION_QUOTE_STALE` | Atualizar condições e exigir confirmação novamente |
| 409 `INVALID_RESERVATION_STATE` / `CANCELLATION_NOT_ALLOWED` / `CHECK_IN_NOT_ALLOWED` | Recarregar reserva e exibir a restrição |
| 409 `IDEMPOTENCY_CONFLICT` | Corrigir o uso da chave; não repetir automaticamente com payload alterado |
| 409 `REQUEST_IN_PROGRESS` / 429 `RATE_LIMITED` | Aguardar `Retry-After` e repetir a mesma operação |
| 422 `INVALID_STAY` / `GUEST_LIMIT_EXCEEDED` | Corrigir datas/ocupação antes de buscar ou reservar |
| Rede / 500 / 503 | Exibir retry com backoff; manter a chave da mutação e consultar o estado quando houver ID |

## Consumir os tipos

Depois que existir um `package.json` no frontend, adicione o pacote local a partir de `frontend(react)/`:

```sh
npm install ../contracts
```

Importe apenas tipos; não existe cliente HTTP em runtime neste pacote:

```ts
import type { components, operations } from '@hotel-management/api-contracts';

type Reservation = components['schemas']['Reservation'];
type ApiError = components['schemas']['ApiError'];
type CreateReservation =
  operations['createReservation']['requestBody']['content']['application/json'];
type ReservationResponse =
  operations['getReservation']['responses'][200]['content']['application/json'];
```

Esses tipos podem ser usados com `fetch`, Axios ou um cliente compatível com OpenAPI. Tipos TypeScript não validam JSON em runtime. Os exemplos de payload e resposta em `components.examples` da especificação podem alimentar mocks, inclusive lista vazia, hold vencido, pagamento pendente/falho e cancelamento com falha de reembolso.

Exemplo de requisição após bootstrap e login; a chave é criada fora da função para ser preservada no retry:

```ts
const idempotencyKey = crypto.randomUUID();

async function reserve(
  payload: CreateReservation,
  csrfToken: string,
): Promise<Response> {
  return fetch('/api/v1/reservations', {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-Token': csrfToken,
      'Idempotency-Key': idempotencyKey,
    },
    body: JSON.stringify(payload),
  });
}
```

Inspecione `response.ok` e o status antes de ler o JSON. Uma resposta 204 não possui JSON. Em respostas de erro, leia `ApiError`; trate também falhas de transporte ou respostas sem JSON. Evite armazenar reserva, contato do hóspede ou sessão em cache público.

## Implementação restante e decisões abertas

A adoção do contrato não implementa rotas nem altera o CRUD atual. A implementação precisa adicionar prefixo/versionamento, validação estrita, sessão/CSRF, autorização, erros comuns, headers, persistência de quartos/reservas/holds e garantias de concorrência. A integração OpenAPI em NestJS deve usar [`@nestjs/swagger`](https://docs.nestjs.com/openapi/introduction.md), mantendo este documento como referência até haver implementação equivalente.

Continuam abertos: provedor de pagamento, biblioteca de autenticação e provisionamento de contas, duração real dos holds e das cotações de cancelamento, políticas e taxas comerciais, moedas e fusos de cada propriedade, além da API administrativa de inventário. Esses valores devem vir do servidor sem exigir cálculos comerciais no React. CRUD administrativo, cadastro/recuperação de senha, checkout de saída e múltiplos quartos não fazem parte deste contrato de navegação do hóspede.

Antes de conectar o frontend à API real, verificar pelo HTTP: fluxo de busca → login → hold → pagamento → confirmação; duas reservas concorrentes do mesmo quarto; saída/entrada no mesmo dia e mudança de horário de verão; expiração durante pagamento; respostas perdidas e replays; eventos de pagamento duplicados e tardios; cancelamento com reembolso pendente/falho; acesso cruzado entre hóspedes e propriedades; check-in sem pagamento, fora da janela e repetido.
