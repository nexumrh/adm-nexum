# Checagem do CRM antes de publicar

O site adm.nexumdp.com.br é publicado pelo fluxo `.github/workflows/publicar.yml` (GitHub Actions, sem custo: o repositório é público).

## O que acontece a cada envio para o main
1. Se nenhum arquivo do CRM mudou desde a última versão aprovada (tag `crm-ok`), o site é publicado na hora, sem testes.
   Arquivos do CRM = `crm.html`, `crm*.js`, `crm*.css`, esta pasta e os scripts locais que o `crm.html` carrega.
2. Se mudou, roda `node rodar.mjs` (todos os testes do CRM com dados simulados, uns 6 minutos).
   - Passou: publica tudo e move a tag `crm-ok` para este commit.
   - Falhou: publica as outras telas normalmente, mas o CRM (`crm.html` e `crm*.js/css`) volta aos arquivos da tag `crm-ok`.
     A execução fica vermelha no Actions e o resumo mostra qual teste falhou. O CRM só volta a ser atualizado quando os testes passarem.

Enquanto Settings > Pages > Source não estiver em "GitHub Actions", a publicação continua pelo modo antigo e o fluxo só checa e avisa.

## Rodar antes de enviar (recomendado para quem mexer no CRM)
```
cd testes/crm
npm ci
CHROME=/caminho/do/chrome node rodar.mjs          # tudo
CHROME=/caminho/do/chrome node rodar.mjs t-rev    # só um teste
```
Sem `CHROME`, procura /usr/bin/google-chrome, /usr/bin/chromium e /tmp/chromium.

## Para os outros threads
- Mudou o CRM? Rode `node rodar.mjs` antes do push. Função nova no CRM: acrescente um teste aqui (copie o formato de `t-rev.mjs`) e uma linha na lista `TESTES` do `rodar.mjs`.
- Mexeu em outra tela (index.html, equipe, nex...)? Nada muda: publica como antes. Só se a tela usar um script que o `crm.html` também carrega, os testes do CRM rodam.
- Teste que quebrou por mudança de propósito (texto, layout): conserte o teste no mesmo commit.

## Limite
Os testes usam um Firebase simulado (`fake-firebase.js` + `seed.js`), não o Firebase de verdade: não pegam regras do Firestore que faltam colar, servidor fora do ar nem dados reais diferentes dos simulados.
