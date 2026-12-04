/* =========================================================
   CONFIGURAÇÃO DO SITE — edite aqui
   ========================================================= */
window.CONFIG = {
  // Número do WhatsApp que recebe os pedidos (só números, com DDI 55 + DDD).
  // [PALPITE] troque pelo número real.
  whatsapp: "5500000000000",

  // URL do Web App do Google Apps Script (veja LEIA-ME.md, passo 2).
  // Deixe vazio ("") para pular o salvamento na planilha.
  sheetsUrl: "",

  moeda: "BRL",
  textoTopo: "Atendimento e finalização do pedido pelo WhatsApp",
};

/* =========================================================
   CATEGORIAS E PRODUTOS — todos FICTÍCIOS (exemplos)
   Para adicionar um produto, copie um bloco { ... } e mude os campos.
   "imagem" pode ser um caminho tipo "assets/produtos/foto.jpg"; vazio usa o ícone da marca.
   ========================================================= */
window.CATEGORIAS = [
  { id: "cat1", nome: "Categoria 1" },
  { id: "cat2", nome: "Categoria 2" },
  { id: "cat3", nome: "Categoria 3" },
  { id: "cat4", nome: "Categoria 4" },
];

window.PRODUTOS = [
  { id: "p01", nome: "Produto Exemplo Alfa", categoria: "cat1", preco: 149.9, precoAntigo: 189.9, descricao: "Descrição curta do produto. Texto de exemplo para mostrar o layout.", detalhe: "Caixa com 30 unidades", destaque: true, imagem: "" },
  { id: "p02", nome: "Produto Exemplo Beta", categoria: "cat1", preco: 89.9, descricao: "Descrição curta do produto. Texto de exemplo para mostrar o layout.", detalhe: "Frasco 60 ml", imagem: "" },
  { id: "p03", nome: "Produto Exemplo Gama", categoria: "cat1", preco: 219.0, descricao: "Descrição curta do produto. Texto de exemplo para mostrar o layout.", detalhe: "Kit com 2", destaque: true, imagem: "" },
  { id: "p04", nome: "Produto Exemplo Delta", categoria: "cat2", preco: 59.9, precoAntigo: 74.9, descricao: "Descrição curta do produto. Texto de exemplo para mostrar o layout.", detalhe: "Pote 300 g", imagem: "" },
  { id: "p05", nome: "Produto Exemplo Épsilon", categoria: "cat2", preco: 129.9, descricao: "Descrição curta do produto. Texto de exemplo para mostrar o layout.", detalhe: "Caixa com 60 unidades", destaque: true, imagem: "" },
  { id: "p06", nome: "Produto Exemplo Zeta", categoria: "cat2", preco: 39.9, descricao: "Descrição curta do produto. Texto de exemplo para mostrar o layout.", detalhe: "Unidade", imagem: "" },
  { id: "p07", nome: "Produto Exemplo Eta", categoria: "cat3", preco: 299.0, precoAntigo: 349.0, descricao: "Descrição curta do produto. Texto de exemplo para mostrar o layout.", detalhe: "Kit completo", imagem: "" },
  { id: "p08", nome: "Produto Exemplo Teta", categoria: "cat3", preco: 179.9, descricao: "Descrição curta do produto. Texto de exemplo para mostrar o layout.", detalhe: "Caixa com 10 unidades", imagem: "" },
  { id: "p09", nome: "Produto Exemplo Iota", categoria: "cat4", preco: 24.9, descricao: "Descrição curta do produto. Texto de exemplo para mostrar o layout.", detalhe: "Unidade", imagem: "" },
  { id: "p10", nome: "Produto Exemplo Kappa", categoria: "cat4", preco: 69.9, descricao: "Descrição curta do produto. Texto de exemplo para mostrar o layout.", detalhe: "Frasco 120 ml", destaque: true, imagem: "" },
];
