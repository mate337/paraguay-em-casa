/**
 * Paraguay em Casa — recebe pedidos do site e grava na planilha.
 * Cole este código em: Planilha > Extensões > Apps Script.
 * Depois: Implantar > Nova implantação > Tipo "App da Web"
 *   - Executar como: Eu
 *   - Quem pode acessar: Qualquer pessoa
 * Copie a URL gerada (termina em /exec) para config.js -> sheetsUrl.
 */

const ABA_PEDIDOS = "Pedidos";
const ABA_ITENS = "Itens";

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const p = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    const pedidos = aba_(ss, ABA_PEDIDOS, ["Data", "Pedido", "Nome", "Telefone", "Cidade", "Itens", "Total (R$)", "Observações", "Status"]);
    const resumo = (p.itens || []).map(i => `${i.qtd}x ${i.nome}`).join("; ");
    pedidos.appendRow([new Date(), p.id, texto_(p.nome), texto_(p.telefone), texto_(p.cidade), texto_(resumo), Number(p.total) || 0, texto_(p.obs), "Novo"]);

    const itens = aba_(ss, ABA_ITENS, ["Pedido", "Produto (id)", "Produto", "Qtd", "Preço unit.", "Subtotal"]);
    (p.itens || []).forEach(i => itens.appendRow([p.id, texto_(i.id), texto_(i.nome), Number(i.qtd) || 0, Number(i.preco) || 0, Number(i.subtotal) || 0]));

    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, erro: String(err) })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function aba_(ss, nome, cabecalho) {
  let sh = ss.getSheetByName(nome);
  if (!sh) {
    sh = ss.insertSheet(nome);
    sh.appendRow(cabecalho);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, cabecalho.length).setFontWeight("bold");
  }
  return sh;
}

// Evita que um texto começando com = + - @ vire fórmula na planilha.
function texto_(v) {
  v = String(v == null ? "" : v).slice(0, 1000);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}
