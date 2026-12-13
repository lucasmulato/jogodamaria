# MARI DEV.EXE — Convite Interativo 2.0

Convite interativo em pixel art, feito em HTML/CSS/JS puro: sem framework, sem build e sem dependências. As escolhas ficam salvas no navegador.

## Rodar localmente

**Opção 1 — abrir o arquivo direto**

1. Abra `index.html` no navegador.

**Opção 2 — servir a pasta (recomendado; reproduz o comportamento da Vercel)**

```bash
cd jogodamaria
python3 -m http.server 8000
```

Acesse `http://localhost:8000`.

Para testar como celular no computador, use a visualização responsiva/DevTools do navegador (larguras de 360px e 390px são recomendadas).

## Arquivos

- `index.html`: estrutura das telas e metadados (viewport, descrição, Open Graph, theme-color, favicon).
- `style.css`: visual, efeitos, animações e layout responsivo.
- `script.js`: missões, escolhas, salvamento e jogo final.
- `favicon.svg`: ícone da aba do navegador.
- `vercel.json`: URLs limpas e cabeçalhos de cache/segurança — não adiciona etapa de build.

## Recursos

- Busca de corações com lanterna que segue o dedo/mouse.
- Estrelas arrastáveis para pontos de uma constelação.
- Calendário e identificação de signo.
- Cenários diferentes para dia e noite.
- Baú que exige cinco toques e sorteia um entre quatro itens; evita repetir o item da partida anterior.
- Seletor de dificuldade e jogo final com inimigos, armadilhas, vidas e cronômetro.
- Tela de vitória e Game Over em sobreposição.
- As escolhas ficam salvas no navegador; reiniciar o desafio não apaga as escolhas.

## Personalização

- Textos e etapas: array `steps` no `script.js`.
- Itens do baú: array `loot` no `script.js`.
- Cores: variáveis no início de `style.css`.

## Deploy na Vercel

1. Envie o repositório para o GitHub (neste caso, `lucasmulato/jogodamaria`).
2. Na Vercel: **Add New… → Project** e importe `lucasmulato/jogodamaria`.
3. Use exatamente estas configurações de importação:
   - **Root Directory:** `.` (padrão — `index.html` está na raiz do repositório).
   - **Framework Preset:** `Other`.
   - **Build Command:** vazio (nada é executado).
   - **Output Directory:** vazio/padrão (raiz do repositório).
   - **Install Command:** vazio.
   - **Environment Variables:** nenhuma.
4. Clique em **Deploy**. O `vercel.json` aplica `cleanUrls`, `trailingSlash: false` e os cabeçalhos: HTML com `max-age=0, must-revalidate`; CSS/JS/SVG/imagens com `max-age=86400`.
5. Esta entrega não alterou `main`. Para publicar sem mesclar, defina **Production Branch** como `chore/vercel-deploy` em **Project Settings → Git** (ou faça deploy dessa branch como Preview). Quando a branch for mesclada em `main`, aponte a Production Branch de volta para `main`.

## Observação

O áudio é gerado pelo navegador e só toca depois que a pessoa ativa o botão de som. A fonte pixelada é carregada do Google Fonts; sem internet, usa uma fonte alternativa.

## Envio das respostas por e-mail

Ao chegar na tela **MISSÃO FINALIZADA**, o jogo envia o resumo completo das escolhas (nome, signo, clima/plano, ideia/atividade, dia ou noite, item do baú, data e horário agendados, dificuldade, vidas e tempo restantes, estrelas coletadas e data/hora do envio) para o endereço de destino.

O envio usa o FormSubmit, sem backend próprio. A URL fica na constante `FORMSUBMIT_ENDPOINT` em `script.js`. **O valor atual é um placeholder (`ALIAS_PENDENTE`)** — substitua pelo alias real fornecido após a ativação e publique essa alteração. O endereço de destino não fica registrado neste repositório.

### Ativação necessária (uma vez)

O FormSubmit exige confirmação do destinatário: na **primeira** entrega ele envia um e-mail de confirmação para a caixa de destino. A Maria deve abrir esse e-mail e clicar no link para confirmar. Só depois disso os próximos envios começam a chegar.

1. Substituir o placeholder pelo alias real e publicar.
2. O Lucas faz uma jogada completa no site publicado (com um nome de teste diferente) até **MISSÃO FINALIZADA** para disparar o e-mail de ativação.
3. A Maria clica no link de confirmação recebido.
4. A partir daí, cada jogada concluída com escolhas diferentes envia o resumo; a tela mostra a linha discreta `Respostas enviadas ✉`.

O jogo evita duplicatas: o mesmo conjunto de escolhas é enviado no máximo uma vez por navegador (marcador em `localStorage`, gravado somente após sucesso). Se a conexão falhar, nada alarmante aparece: o resumo permanece na tela e surge um botão discreto **copiar respostas**, que copia tudo como texto para envio manual.
