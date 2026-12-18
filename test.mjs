import { chromium } from "playwright";
import { preview } from "vite";
const server = await preview({ preview: { host: "127.0.0.1" } });
const browser = await chromium.launch({
  channel: process.env.BROWSER || "msedge",
});
try {
  for (const width of [1440, 390]) {
    const p = await browser.newPage({ viewport: { width, height: 900 } });
    p.setDefaultTimeout(3500);
    p.on("pageerror", console.error);
    await p.goto(server.resolvedUrls.local[0]);
    const drive = p.getByRole("link", { name: "Descargar en Drive" });
    await drive.waitFor();
    if (
      (await drive.getAttribute("href")) !==
      "https://drive.google.com/drive/folders/126pnWL_5zolFXW2hSPVfiwclFaArt1fk?usp=sharing"
    )
      throw Error("URL de Drive incorrecta");
    await p.goto(server.resolvedUrls.local[0] + "#Descargas");
    await p.getByRole("heading", { name: "Descargas" }).waitFor();
    await drive.waitFor();
    await p.locator(".brand").click();
    await p.getByText("Explorar aplicaciones").click();
    await p.getByText("Ver aplicación").click();
    await p.getByText("Consultar disponibilidad PRO").click();
    console.log(width, await p.locator("textarea").inputValue());
    await p.getByLabel("Buscar").click();
    await p.getByPlaceholder("Buscar en TECNOBETO").fill("ocr");
    await p.getByText("Leer artículo").click();
    if (width < 1000) await p.getByLabel("Menú").click();
    await p.locator("nav").getByText("Blog").click();
    await p.getByRole("button", { name: "Tutoriales" }).click();
    await p.getByText("Leer artículo").waitFor();
    await p.getByLabel("Cambiar tema").click();
    await p.locator(".brand").click();
    await p.locator("h1").waitFor();
    console.log(
      await p.evaluate(() =>
        [...document.querySelectorAll("h1,nav,.copy,.chip,.product")].map(
          (x) => [
            x.tagName,
            x.offsetWidth,
            x.scrollWidth,
            x.getBoundingClientRect().right,
          ],
        ),
      ),
    );
  }
} finally {
  await browser.close();
  server.httpServer.close();
}
