/* =========================================================
   CONFIGURAÇÃO DO SITE — edite aqui
   ========================================================= */
window.CONFIG = {
  // Número do WhatsApp que recebe os pedidos (só números, com DDI 55 + DDD).
  // [PALPITE] troque pelo número real.
  whatsapp: "5500000000000",

  // URL do Web App do Google Apps Script (veja LEIA-ME.md, passo 2).
  // Deixe vazio ("") para pular o salvamento na planilha.
  sheetsUrl: "https://script.google.com/macros/s/AKfycbzqucvlXGDi9Fj_i-Fo_OjXEgL-pQXs_-jR3TuzN_5qoUgaqenfO9RhobvNcc77btIxzA/exec",

  /* ---------- PRODUTOS PELA PLANILHA DO GOOGLE ----------
     Cole aqui o link da planilha de produtos (veja LEIA-ME, "Produtos pela planilha").
     A planilha precisa estar compartilhada como "Qualquer pessoa com o link: Leitor".
     Mudou a planilha → o site atualiza sozinho (pode levar 1 a 5 minutos).
     Deixe vazio ("") para usar a lista fixa de produtos.js. */
  planilhaProdutos: "", // planilha: https://docs.google.com/spreadsheets/d/1fLSL4mAf4tm4J3pVI1D-Kh_fhSwf6B8MxklknVYe4jY/edit (desligada até ser preenchida)

  moeda: "BRL",
  textoTopo: "Atendimento e finalização do pedido pelo WhatsApp",

  /* ---------- BANNERS DO TOPO (carrossel) ----------
     Não precisa mexer em código: basta colocar as imagens na pasta
     assets/banners/ com estes nomes (o site encontra sozinho, até 10):
        banner1.jpg          → versão computador  (1920 x 640 px)
        banner1-mobile.jpg   → versão celular     (1080 x 1080 px)
        banner2.jpg, banner2-mobile.jpg, banner3.jpg ...
     Aceita .jpg, .webp ou .png. A ordem segue o número.
     Sem a versão -mobile, o celular mostra a de computador.
     Para tirar um banner, apague os arquivos dele (e renumere os seguintes).
     Sem nenhum banner na pasta, volta o topo verde padrão. */
  bannerTempo: 5, // segundos em cada banner

  // Opcional: para onde cada banner leva ao ser clicado.
  // Use o id de um atalho/categoria (ex.: "medicube") ou um link completo (https://...).
  bannerLinks: {
    1: "medicube",
    2: "todos-perfumes",
    3: "skincare",
  },

  /* ---------- ATALHOS DE CATEGORIAS (faixa abaixo do banner) ----------
     nome: texto do botão · categorias: nomes das categorias (iguais aos da planilha)
     imagem (opcional): foto do atalho; sem ela, usa a 1ª foto da categoria. */
  atalhos: [
    { id: "skincare", nome: "Skincare", categorias: ["Skincare"], imagem: "assets/produtos/p0691.webp" },
    { id: "todos-perfumes", nome: "Perfumes", categorias: ["Perfumes árabes", "Perfumes de nicho", "Perfumes importados"], imagem: "assets/produtos/p0459.webp" },
    { id: "medicube", nome: "Medicube", categorias: ["Medicube"], imagem: "assets/produtos/p0409.webp" },
    { id: "capilar", nome: "Capilar", categorias: ["Capilar"], imagem: "assets/produtos/p0381.webp" },
  ],
};

/* Categorias e produtos ficam em produtos.js */
