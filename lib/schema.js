/* Tipos de bloco do site e os campos que o painel mostra.
   kind: line (uma linha) · text (parágrafo) · list (lista de frases) · items (lista de cartões)
   Nos textos: **negrito**, *itálico* e Enter para quebrar linha. */

export const TYPES = {
  hero: { label: "Capa", fields: [
    { key: "tag", label: "Faixa vermelha", kind: "line" },
    { key: "eyebrow", label: "Frase pequena", kind: "line" },
    { key: "title", label: "Título que aparece ao rolar", kind: "text" },
  ]},
  marquee: { label: "Faixa que corre", fields: [
    { key: "items", label: "Frases da faixa", kind: "list" },
  ]},
  pain: { label: "Texto que acende", fields: [
    { key: "eyebrow", label: "Frase pequena", kind: "line" },
    { key: "text", label: "Texto", kind: "text", plain: true },
  ]},
  call: { label: "Bloco com foto e título em caixas", fields: [
    { key: "eyebrow", label: "Frase pequena", kind: "line" },
    { key: "boxes", label: "Título (uma caixa por linha)", kind: "list" },
    { key: "lead", label: "Texto em destaque", kind: "text" },
    { key: "text", label: "Texto", kind: "text" },
  ]},
  powers: { label: "Cartões com rolagem lateral", fields: [
    { key: "eyebrow", label: "Frase pequena", kind: "line" },
    { key: "title", label: "Título", kind: "line" },
    { key: "items", label: "Cartões", kind: "items", max: 3, itemFields: [
      { key: "title", label: "Título", kind: "line" }, { key: "text", label: "Texto", kind: "text" } ] },
    { key: "quote", label: "Frase do último cartão", kind: "line" },
    { key: "quoteAuthor", label: "Autoria da frase", kind: "line" },
  ]},
  club: { label: "Chão, chão, chão (cartões)", fields: [
    { key: "pill", label: "Etiqueta verde", kind: "line" },
    { key: "kickerBefore", label: "Frase antes do título", kind: "line" },
    { key: "boxes", label: "Título (uma caixa por linha)", kind: "list" },
    { key: "kickerAfter", label: "Frase depois do título", kind: "line" },
    { key: "lead", label: "Texto", kind: "text" },
    { key: "items", label: "Cartões", kind: "items", itemFields: [
      { key: "icon", label: "Ícone (emoji)", kind: "line" }, { key: "title", label: "Título", kind: "line" }, { key: "text", label: "Texto", kind: "text" } ] },
    { key: "ctaLabel", label: "Botão", kind: "line" },
    { key: "ctaNote", label: "Frase ao lado do botão", kind: "line" },
  ]},
  dive: { label: "Mergulho (animação)", fields: [
    { key: "line1", label: "Primeira frase", kind: "line" },
    { key: "line2", label: "Segunda frase", kind: "line" },
    { key: "pill", label: "Etiqueta", kind: "line" },
    { key: "title", label: "Título final", kind: "line" },
  ]},
  ocean: { label: "Bloco azul com lista numerada", fields: [
    { key: "sub", label: "Título", kind: "text" },
    { key: "paragraphs", label: "Parágrafos", kind: "list", long: true },
    { key: "ctaLabel", label: "Botão", kind: "line" },
    { key: "items", label: "Lista numerada", kind: "items", itemFields: [
      { key: "title", label: "Título", kind: "line" }, { key: "text", label: "Texto", kind: "text" } ] },
  ]},
  forwho: { label: "Para quem é", fields: [
    { key: "eyebrow", label: "Frase pequena", kind: "line" },
    { key: "title", label: "Título", kind: "line" },
    { key: "items", label: "Itens", kind: "list", long: true },
    { key: "notText", label: "Para quem não é", kind: "text" },
    { key: "ctaLabel", label: "Botão", kind: "line" },
  ]},
  author: { label: "Quem conduz", fields: [
    { key: "eyebrow", label: "Frase pequena", kind: "line" },
    { key: "title", label: "Nome", kind: "line" },
    { key: "lead", label: "Texto em destaque", kind: "text" },
    { key: "paragraphs", label: "Parágrafos", kind: "list", long: true },
    { key: "creds", label: "Formações (etiquetas)", kind: "list" },
  ]},
  events: { label: "Últimos eventos (fotos)", fields: [
    { key: "eyebrow", label: "Frase pequena", kind: "line" },
    { key: "boxes", label: "Título (uma caixa por linha)", kind: "list" },
    { key: "intro", label: "Texto", kind: "text" },
    { key: "items", label: "Legendas das fotos", kind: "items", max: 5, itemFields: [
      { key: "title", label: "Nome do evento", kind: "line" }, { key: "text", label: "Detalhe", kind: "line" } ] },
    { key: "moreLabel", label: "Botão do Instagram", kind: "line" },
  ]},
  testimonials: { label: "Depoimentos", fields: [
    { key: "eyebrow", label: "Frase pequena", kind: "line" },
    { key: "title", label: "Título", kind: "text" },
    { key: "items", label: "Depoimentos", kind: "items", itemFields: [
      { key: "text", label: "Depoimento", kind: "text" }, { key: "name", label: "Nome", kind: "line" }, { key: "detail", label: "Detalhe", kind: "line" } ] },
    { key: "ctaLabel", label: "Botão", kind: "line" },
  ]},
  oracle: { label: "Oráculo (cartas)", fields: [
    { key: "pill", label: "Etiqueta", kind: "line" },
    { key: "title", label: "Título", kind: "line" },
    { key: "intro", label: "Texto", kind: "text" },
    { key: "buttonLabel", label: "Botão", kind: "line" },
    { key: "items", label: "Cartas", kind: "items", itemFields: [
      { key: "title", label: "Nome da carta", kind: "line" }, { key: "text", label: "Recado", kind: "text" }, { key: "practice", label: "Prática de 30 segundos", kind: "text" } ] },
  ]},
  offer: { label: "Oferta e preço", fields: [
    { key: "eyebrow", label: "Frase pequena", kind: "line" },
    { key: "boxes", label: "Título (uma caixa por linha)", kind: "list" },
    { key: "listTitle", label: "Título da lista", kind: "line" },
    { key: "items", label: "O que está incluso", kind: "list" },
    { key: "tag", label: "Etiqueta do preço", kind: "line" },
    { key: "note", label: "Frase acima do preço", kind: "line" },
    { key: "priceLabel", label: "Rótulo do preço", kind: "line" },
    { key: "price", label: "Valor (só o número)", kind: "line" },
    { key: "priceSuffix", label: "Depois do valor (ex.: /mês)", kind: "line" },
    { key: "terms", label: "Garantia / condições", kind: "text" },
    { key: "ctaLabel", label: "Botão de compra", kind: "line" },
    { key: "scarcity", label: "Frase abaixo do botão", kind: "line" },
  ]},
  faq: { label: "Perguntas frequentes", fields: [
    { key: "title", label: "Título", kind: "line" },
    { key: "items", label: "Perguntas", kind: "items", itemFields: [
      { key: "title", label: "Pergunta", kind: "line" }, { key: "text", label: "Resposta", kind: "text" } ] },
  ]},
  final: { label: "Chamado final (vermelho)", fields: [
    { key: "title", label: "Título", kind: "text" },
    { key: "text", label: "Texto", kind: "text" },
    { key: "ctaLabel", label: "Botão", kind: "line" },
    { key: "small", label: "Frase abaixo do botão", kind: "line" },
  ]},
  gaia: { label: "Águas de Gaia", fields: [
    { key: "pill", label: "Etiqueta", kind: "line" },
    { key: "title", label: "Título", kind: "line" },
    { key: "sub", label: "Subtítulo", kind: "line" },
    { key: "text", label: "Texto", kind: "text" },
    { key: "items", label: "Itens", kind: "list" },
    { key: "ctaLabel", label: "Botão (WhatsApp do Gaia)", kind: "line" },
  ]},
  text: { label: "Bloco de texto", fields: [
    { key: "theme", label: "Cor do fundo", kind: "select", options: [
      ["areia", "Areia"], ["branca", "Branco"], ["vermelho", "Vermelho"], ["azul", "Azul"], ["verde", "Verde-água"] ] },
    { key: "eyebrow", label: "Frase pequena", kind: "line" },
    { key: "title", label: "Título", kind: "text" },
    { key: "text", label: "Texto", kind: "text" },
    { key: "ctaLabel", label: "Botão (deixe vazio para não ter)", kind: "line" },
    { key: "ctaLink", label: "O botão leva para", kind: "select", options: [
      ["checkout", "Compra (checkout, ou WhatsApp se não houver)"], ["whatsapp", "WhatsApp"], ["#oferta", "Seção da oferta"], ["url", "Outro link"] ] },
    { key: "ctaUrl", label: "Outro link (se escolheu “Outro link”)", kind: "line" },
  ]},
};

/* bloco novo criado pelo painel */
export function newTextBlock() {
  return {
    id: "bloco-" + Math.random().toString(36).slice(2, 8),
    type: "text", name: "Novo bloco de texto", theme: "areia",
    eyebrow: "", title: "Título do bloco", text: "Escreva aqui o texto do bloco.",
    ctaLabel: "", ctaLink: "checkout", ctaUrl: "",
  };
}

export const SETTINGS_FIELDS = [
  { key: "checkoutUrl", label: "Link de checkout (vazio = botões de compra vão para o WhatsApp)", kind: "line" },
  { key: "whatsapp", label: "WhatsApp (só números, com 55 e DDD)", kind: "line" },
  { key: "whatsMsg", label: "Mensagem pronta do WhatsApp", kind: "text" },
  { key: "gaiaWhatsapp", label: "WhatsApp do Águas de Gaia", kind: "line" },
  { key: "gaiaMsg", label: "Mensagem pronta do Águas de Gaia", kind: "text" },
  { key: "instagram", label: "Link do Instagram", kind: "line" },
  { key: "youtube", label: "Link do YouTube", kind: "line" },
  { key: "navCta", label: "Botão do menu", kind: "line" },
  { key: "floatCta", label: "Barra verde do celular", kind: "line" },
  { key: "title", label: "Título da aba do navegador / Google", kind: "line" },
  { key: "description", label: "Descrição para o Google", kind: "text" },
  { key: "footerName", label: "Rodapé: nome", kind: "line" },
  { key: "footerCopy", label: "Rodapé: direitos", kind: "line" },
];
