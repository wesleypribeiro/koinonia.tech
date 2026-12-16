const assert = require("node:assert/strict");
const { test } = require("node:test");
const { whatsappLink, whatsapp, planContact, briefingContact } = require("../src/lib/whatsapp.ts");

function message(link) {
  const url = new URL(link.href);
  assert.equal(url.origin + url.pathname, "https://wa.me/5512997152029");
  assert.deepEqual([...url.searchParams.keys()], ["text"]);
  assert.equal(link["data-track-event"], "whatsapp_click");
  for (const [name, value] of Object.entries(link)) {
    if (name !== "href" && value) assert.match(value, /^[a-z_-]+$/);
  }
  return url.searchParams.get("text");
}

test("origens institucionais, contato, processo e Sobre", () => {
  const intro = "Olá! Conheci a Koinonia Dev pelo site e gostaria de conversar sobre um projeto para minha empresa.";
  const contact = "Olá! Estava navegando pelo site da Koinonia Dev e gostaria de conversar sobre um projeto. Podemos falar?";
  for (const location of ["hero", "navbar", "mobile_menu", "contact", "footer"]) {
    const link = whatsappLink(location);
    assert.equal(link["data-track-location"], location);
    assert.equal(message(link), ["contact", "footer"].includes(location) ? contact : intro);
  }
  for (const section of ["hero", "process", "about", "contact", "footer"]) {
    assert.equal(message(whatsappLink("floating", { section })), message(whatsappLink(section)));
  }
  assert.equal(message(whatsappLink("about")), "Olá, Wesley! Conheci um pouco da história da Koinonia Dev pelo site e gostaria de conversar sobre uma ideia que tenho para o meu negócio.");
  assert.equal(message(whatsappLink("process")), "Olá! Conheci o processo de desenvolvimento da Koinonia Dev pelo site e gostaria de saber como podemos iniciar um projeto juntos.");
});

test("serviço destacado e serviço indefinido", () => {
  const texts = {
    sistemas: "Olá! Vi no site da Koinonia Dev que vocês desenvolvem sistemas sob medida. Gostaria de entender como poderiam me ajudar a melhorar os processos da minha empresa.",
    sites: "Olá! Conheci a Koinonia Dev pelo site e tenho interesse em desenvolver um site profissional para minha empresa. Gostaria de saber como funciona e solicitar um orçamento.",
    ecommerce: "Olá! Tenho interesse em criar uma loja virtual para vender meus produtos pela internet. Gostaria de conhecer as soluções da Koinonia Dev.",
    automacao_ia: "Olá! Vi as soluções de automação e inteligência artificial no site da Koinonia Dev e gostaria de entender como aplicá-las ao meu negócio.",
  };
  for (const [service, text] of Object.entries(texts)) {
    assert.equal(message(whatsappLink("services", { service })), text);
    const link = whatsappLink("floating", { section: "services", service });
    assert.equal(message(link), text);
    assert.equal(link["data-track-service"], service);
    assert.equal(link["data-track-project"], undefined);
  }
  assert.equal(message(whatsappLink("floating", { section: "services" })), "Olá! Conheci os serviços da Koinonia Dev e gostaria de entender qual solução seria mais adequada para minha empresa.");
});

test("projetos usam ID estável, sem depender de título ou posição", () => {
  const texts = {
    esfihou: "Olá! Vi o projeto do Esfihou Delivery no portfólio de vocês e gostaria de conhecer as possibilidades para o meu negócio.",
    "eduardo-silva": "Olá! Vi o site que vocês desenvolveram para o Eduardo Silva Pisos de Madeira e gostaria de apresentar meus serviços profissionalmente na internet também.",
    artech: "Olá! Vi o projeto que vocês desenvolveram para a Artech Ar Condicionado e gostaria de conversar sobre um site para minha empresa.",
    "cultura-americana": "Olá! Conheci o trabalho de vocês pelo projeto da Cultura Americana School e gostaria de saber como desenvolver algo semelhante para o meu negócio.",
  };
  for (const [id, text] of Object.entries(texts)) {
    const project = { id, title: "Título alternativo" };
    const link = whatsappLink("floating", { section: "portfolio", project });
    assert.equal(message(link), text);
    assert.equal(message(whatsappLink("portfolio", { project })), text);
    assert.equal(link["data-track-section"], "portfolio");
    assert.equal(link["data-track-location"], "floating");
    assert.equal(link["data-track-type"], "floating");
    assert.equal(link["data-track-project"], id);
    assert.equal(link["data-track-service"], undefined);
  }
});

test("fallback sem contexto e projeto futuro com caracteres reservados", () => {
  for (const section of [undefined, "desconhecida", "portfolio"]) {
    const link = whatsappLink("floating", { section });
    assert.equal(link.href, whatsapp.href);
    assert.equal(message(link), "Olá! Conheci a Koinonia Dev pelo site e gostaria de mais informações sobre os serviços de vocês.");
  }
  const project = { id: "novo", title: "José & Irmãos + 50% #1?" };
  const link = whatsappLink("floating", { section: "portfolio", project });
  const expected = "Olá! Vi o projeto que vocês desenvolveram para José & Irmãos + 50% #1? e gostaria de conversar sobre um projeto semelhante para minha empresa.";
  assert.equal(message(link), expected);
  assert.equal(link.href, "https://wa.me/5512997152029?text=" + encodeURIComponent(expected));
});

test("o texto variável fica apenas na URL, sem entrar no rastreamento", () => {
  assert.equal(message(planContact("Plano A & B")), "Olá! Vim pela página de planos e tenho interesse no Plano A & B.");
  assert.equal(message(briefingContact("Café & Cia")), "Oi! Acabei de enviar o briefing da empresa Café & Cia.");
  assert.equal(message(whatsappLink("services", { service: "automacao_ia", message: "Dados\nA + B" })), "Dados\nA + B");
});
