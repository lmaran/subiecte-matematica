/**
 * Helper pentru securizarea datelor prin înlocuire explicită.
 */
export const escapeHelper = {
    /**
     * Previne injectarea de tag-uri în HTML (XSS).
     * input:  <script> -> output: &lt;script&gt;
     */
    // prettier-ignore
    html: (value: string): string =>
        value.replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll('"', "&quot;")
            .replaceAll("'", "&#39;"),

    /**
     * Escape pentru valori de atribute HTML.
     * input:  " onmouseover=" -> output: &#34; onmouseover&#61;&#34;
     */
    htmlAttribute: (value: string): string =>
        value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;"),

    /**
     * Codificare DOAR pentru query parameters în URL. Evită utilizarea acestei funcții pentru alte părți ale URL-ului.
     * input:  "a & b" -> output: a%20%26%20b
     * DA: https://example.com?q=${encodeURIComponent(x)}
     * NU: encodeURIComponent("https://evil.com") sau https://example.com/${encodeURIComponent(x)}/details
     */
    urlComponent: (value: string): string => encodeURIComponent(value),

    /**
     * Escape pentru date inserate în script-uri inline.
     * input:  '; alert(1); -> output: \x27; alert(1);
     * JSON.stringify("O'Reilly") -> "\"O'Reilly\"" (adică valoarea efectivă "O'Reilly" -> escapează inclusiv ghilimelele de la capete)
     * JSON.stringify("O'Reilly").slice(1, -1) -> "O\\x27Reilly" (adică valoarea efectivă O'Reilly -> elimină ghilimelele de la capete)
     */
    jsString: (value: string): string => encodeURIComponent(value),
};
