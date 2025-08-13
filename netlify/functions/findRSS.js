
const axios = require("axios");
const cheerio = require("cheerio");
const { URL } = require("url");

function absolutize(base, href){
  try{
    return new URL(href, base).toString();
  }catch{ return href; }
}

async function tryHeadOrGet(url){
  try{ return await axios.head(url, { timeout: 10000, maxRedirects: 5 }); }
  catch{ return await axios.get(url, { timeout: 10000, maxRedirects: 5 }); }
}

exports.handler = async (event) => {
  const siteUrl = event.queryStringParameters?.url;
  if(!siteUrl){
    return { statusCode: 400, body: JSON.stringify({ error: "URL is required." }) };
  }

  let html;
  try{
    const res = await axios.get(siteUrl, { timeout: 15000, maxRedirects: 5, headers: { "User-Agent": "RSS-Finder/1.0" } });
    html = res.data;
  }catch(e){
    return { statusCode: 500, body: JSON.stringify({ error: "Unable to fetch the website." }) };
  }

  try{
    const $ = cheerio.load(html);
    const candidates = [];

    // 1) <link rel="alternate"> with RSS/Atom types
    $('link[rel="alternate"]').each((_,el)=>{
      const type = ($(el).attr("type")||"").toLowerCase();
      if(type.includes("rss") || type.includes("atom") || type.includes("xml")){
        const href = $(el).attr("href");
        if(href){
          const abs = absolutize(siteUrl, href);
          candidates.push({ url: abs, type: type.includes("atom") ? "atom" : "rss" });
        }
      }
    });

    // 2) Common patterns if none found
    const base = new URL(siteUrl);
    const patterns = [
      "/feed/",
      "/rss/",
      "/feed",
      "/rss",
      "/feeds/posts/default",          // Blogger
      "/atom.xml",
      "/index.xml",
      "/blog/feed/",
      "/news/feed/"
    ];

    for(const p of patterns){
      const testUrl = absolutize(base, p);
      try{
        const res = await tryHeadOrGet(testUrl);
        const ctype = (res.headers["content-type"]||"").toLowerCase();
        if(ctype.includes("xml") || ctype.includes("rss") || ctype.includes("atom")){
          if(!candidates.find(c=>c.url===testUrl)){
            candidates.push({ url: testUrl, type: ctype.includes("atom") ? "atom" : "rss" });
          }
        }
      }catch{ /* ignore */ }
    }

    // unique by URL
    const uniq = [];
    const seen = new Set();
    for(const c of candidates){
      if(!seen.has(c.url)){ seen.add(c.url); uniq.push(c); }
    }

    return { statusCode: 200, body: JSON.stringify({ candidates: uniq }) };
  }catch(e){
    return { statusCode: 500, body: JSON.stringify({ error: "Parsing error." }) };
  }
};
