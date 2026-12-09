# Clube da Bichão do Mar · Centro de Saberes das Águas

Página de vendas de **saberesdasaguas.com.br**, com painel para editar os textos.

## Como funciona
- Os textos ficam em `content/site.json`, organizados em blocos, um por seção do site.
- A página é montada por `api/page.js`, que usa `lib/render.js` e lê a versão mais recente do arquivo no GitHub (a Vercel guarda cópia por 30 s).
- **Painel:** `/admin`. Lá dá para editar, reordenar, excluir e incluir blocos de texto, e trocar o link de checkout e o WhatsApp. Cada "Salvar" vira um commit neste repositório, então tudo tem histórico. Não há banco de dados.
- Visual em `assets/css/style.css`; animações em `assets/js/main.js`.

## Variáveis na Vercel (Settings → Environment Variables)
- `ADMIN_PASSWORD`: senha do painel
- `GITHUB_TOKEN`: token *fine-grained* com acesso só a este repositório (Contents: Read and write)

## Rodar no computador
```
LOCAL_CONTENT=1 ADMIN_PASSWORD=teste node scripts/dev.js
```
Abra http://localhost:5174 e http://localhost:5174/admin. Com `LOCAL_CONTENT=1`, o painel salva no arquivo local.

Backup da página antiga (vivência): tag `versao-vivencia`.

Identidade visual: Estúdio Caetê.
