/** Read the text of a PDF or text file in the browser. */
export async function readResume(file) {
  if (file.size > 5 * 1024 * 1024) throw new Error("Choose a file under 5 MB.");
  if (/\.(txt|md)$/i.test(file.name)) return (await file.text()).trim();
  if (!/\.pdf$/i.test(file.name)) throw new Error("Choose a PDF or a text file.");
  const [pdfjs, { default: workerUrl }] = await Promise.all([import("pdfjs-dist"), import("pdfjs-dist/build/pdf.worker.min.mjs?url")]);
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const pages = [];
  for (let number = 1; number <= Math.min(pdf.numPages, 6); number += 1) {
    const { items } = await (await pdf.getPage(number)).getTextContent();
    pages.push(items.map((item) => item.str + (item.hasEOL ? "\n" : " ")).join(""));
  }
  const text = pages.join("\n").replace(/[ \t]+/g, " ").trim();
  if (text.length < 50) throw new Error("No text was found in that PDF. It may be a scan, so paste the text instead.");
  return text.slice(0, 12000);
}
