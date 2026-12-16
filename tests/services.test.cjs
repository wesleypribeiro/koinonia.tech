const assert = require("node:assert/strict");
const { test } = require("node:test");
const { services } = require("../src/lib/services.ts");
const { whatsappLink } = require("../src/lib/whatsapp.ts");

test("catálogo mantém a ordem, as páginas publicadas e os detalhes comerciais", () => {
  assert.deepEqual(
    services.map(({ slug }) => slug),
    ["sistemas", "sites-institucionais", "e-commerces", "automacao"],
  );
  assert.deepEqual(
    services.flatMap(({ href }) => (href ? [href] : [])),
    ["/servicos/criacao-de-sites", "/servicos/automacao-whatsapp"],
  );
  for (const service of services) {
    assert.ok(service.description && service.bullets.length);
  }
});

test("cada serviço prepara uma mensagem própria no WhatsApp da empresa", () => {
  assert.deepEqual(services.map(s => s.whatsappId), ["sistemas", "sites", "ecommerce", "automacao_ia"]);
  const links = services.map((service) => {
    const link = whatsappLink("services", { service: service.whatsappId });
    const url = new URL(link.href);
    assert.equal(url.origin, "https://wa.me");
    assert.equal(url.pathname, "/5512997152029");
    assert.equal(link["data-track-service"], service.whatsappId);
    assert.ok(url.searchParams.get("text"));
    return url.href;
  });
  assert.equal(new Set(links).size, services.length);
});
