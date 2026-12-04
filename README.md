# Paraguay em Casa — site catálogo (versão 1)

Site estático (HTML + CSS + JS puro, sem instalar nada). Fluxo: o cliente navega, adiciona ao carrinho, informa nome, telefone e cidade, o pedido é salvo numa planilha Google e o WhatsApp abre com a mensagem pronta.

## Arquivos
| Arquivo | Para que serve |
|---|---|
| `index.html` | Estrutura da página |
| `styles.css` | Visual (cores da marca no topo do arquivo) |
| `app.js` | Carrinho, checkout, planilha e WhatsApp |
| `config.js` | **O que você edita**: número do WhatsApp e URL da planilha |
| `produtos.js` | Categorias e produtos (imagens em `assets/produtos/`) |
| `apps-script/Code.gs` | Código que grava os pedidos na planilha |
| `assets/` | Logos e ícone da ampola (da pasta `00. IDV`) |

## 1. Ver o site no computador
Abra `index.html` com duplo clique. (O envio para a planilha só funciona depois do passo 2.)

## 2. Ligar a planilha Google (salvar pedidos)
1. Crie uma planilha nova no Google Sheets (ex.: "Pedidos Paraguay em Casa").
2. Menu **Extensões > Apps Script**. Apague o conteúdo e cole o arquivo `apps-script/Code.gs`. Salve.
3. Clique **Implantar > Nova implantação**. Em "Tipo", escolha **App da Web**.
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa**
4. Autorize o acesso quando o Google pedir.
5. Copie a URL (termina em `/exec`) e cole em `config.js`, no campo `sheetsUrl`.
6. Faça um pedido de teste. As abas **Pedidos** e **Itens** são criadas sozinhas. A coluna "Status" começa como "Novo" para você controlar o andamento.

> Se alterar o `Code.gs` depois, use **Implantar > Gerenciar implantações > Editar > Nova versão** para a URL continuar a mesma.

## 3. Configurar o WhatsApp
Em `config.js`, troque `whatsapp: "5500000000000"` pelo número real: só dígitos, com 55 + DDD. Ex.: `5541999998888`.

## 4. Produtos e categorias
Tudo em `produtos.js` (448 produtos reais da pasta do Drive). Cada produto tem:
`id` (único), `nome`, `categoria` (id da categoria), `preco`, `precoAntigo` (opcional, mostra desconto), `descricao`, `detalhe` (ex.: "Caixa com 30"), `destaque` (true/false) e `imagem` (caminho de uma foto em `assets/`; vazio usa o ícone da marca).

## 5. Publicar
Qualquer hospedagem estática serve (Vercel, Netlify, GitHub Pages). Basta enviar a pasta `site` inteira.

## Pontos marcados como palpite
- Tom exato do verde-limão (`--lima` em `styles.css`): estimado da peça de marca.
- Textos do FAQ e da barra do topo são exemplos.
- Fonte: Archivo (Google Fonts), parecida com a do logo.
