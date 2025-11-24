import { RawArticle, Source, SourceType } from "../types";

// Strategy interface for CORS proxies
interface ProxyStrategy {
  name: string;
  getUrl: (targetUrl: string) => string;
  // Some proxies return JSON wrapping the content, others return raw text
  isJsonApi?: boolean; 
}

const PROXIES: ProxyStrategy[] = [
  // Rss2Json is extremely reliable for YouTube and standard feeds, returns parsed JSON directly.
  // We use this as primary for stability.
  {
    name: "Rss2Json",
    getUrl: (url) => `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(url)}`,
    isJsonApi: true
  },
  {
    name: "AllOrigins",
    getUrl: (url) => `https://api.allorigins.win/get?url=${encodeURIComponent(url)}&t=${Date.now()}`,
    isJsonApi: true 
  },
  {
    name: "CodeTabs",
    getUrl: (url) => `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`
  },
  {
    name: "ThingProxy",
    getUrl: (url) => `https://thingproxy.freeboard.io/fetch/${url}`
  }
];

// Helper to parse XML content
const parseXmlContent = (xmlContent: string, source: Source, lookbackTime: Date): RawArticle[] => {
    const parser = new DOMParser();
    const xml = parser.parseFromString(xmlContent, "text/xml");
    
    // Check for parser errors
    const parserError = xml.querySelector("parsererror");
    if (parserError) {
        throw new Error("XML Parsing Error: " + parserError.textContent);
    }

    const items = Array.from(xml.querySelectorAll("item"));
    const entries = Array.from(xml.querySelectorAll("entry"));
    const nodeList = [...items, ...entries];

    const articles: RawArticle[] = [];

    const parseDate = (dateStr: string | null | undefined) => {
      if (!dateStr) return null;
      const d = new Date(dateStr);
      return isNaN(d.getTime()) ? null : d;
    };

    nodeList.forEach((node) => {
      const title = node.querySelector("title")?.textContent || "No Title";
      
      let link = node.querySelector("link")?.textContent;
      if (!link || link.trim() === '') {
        link = node.querySelector("link")?.getAttribute("href") || "";
      }

      const encodedContent = node.getElementsByTagNameNS("*", "encoded")[0]?.textContent;
      const anyDescription = node.getElementsByTagNameNS("*", "description")[0]?.textContent;
      const description = encodedContent 
        || node.querySelector("description")?.textContent 
        || anyDescription
        || node.querySelector("summary")?.textContent 
        || node.querySelector("content")?.textContent 
        || "";

      const pubDateStr = node.querySelector("pubDate")?.textContent 
        || node.querySelector("published")?.textContent 
        || node.querySelector("updated")?.textContent;
      
      const pubDate = parseDate(pubDateStr) || new Date();

      if (pubDate >= lookbackTime) {
        articles.push({
          title,
          link: link.trim(),
          content: description.replace(/<[^>]*>?/gm, '').substring(0, 8000), 
          pubDate: pubDate.toISOString(),
          sourceId: source.id,
          sourceName: source.name
        });
      }
    });
    return articles;
};

// Helper to parse Rss2Json response
const parseRss2Json = (data: any, source: Source, lookbackTime: Date): RawArticle[] => {
    if (data.status !== 'ok' || !Array.isArray(data.items)) return [];
    
    const articles: RawArticle[] = [];
    data.items.forEach((item: any) => {
        const pubDate = new Date(item.pubDate);
        if (pubDate >= lookbackTime) {
            articles.push({
                title: item.title,
                link: item.link,
                content: (item.content || item.description || "").replace(/<[^>]*>?/gm, '').substring(0, 8000),
                pubDate: pubDate.toISOString(),
                sourceId: source.id,
                sourceName: source.name
            });
        }
    });
    return articles;
};

export const fetchFeed = async (source: Source): Promise<RawArticle[]> => {
  if (!source.enabled) return [];
  
  let targetUrl = source.url.trim();

  // Handle YouTube format
  if (source.type === SourceType.YOUTUBE) {
    const channelMatch = targetUrl.match(/channel\/(UC[\w-]+)/);
    const isId = !targetUrl.startsWith('http') && targetUrl.startsWith('UC');

    if (channelMatch) {
       targetUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${channelMatch[1]}`;
    } else if (isId) {
       targetUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${targetUrl}`;
    }
  }

  const now = new Date();
  const lookbackTime = new Date(now.getTime() - 72 * 60 * 60 * 1000); // 3 days

  // Try proxies sequentially
  for (const proxy of PROXIES) {
    try {
      const response = await fetch(proxy.getUrl(targetUrl));
      if (!response.ok) continue;

      // Case 1: Rss2Json (Returns pre-parsed JSON)
      if (proxy.name === "Rss2Json") {
          const data = await response.json();
          const articles = parseRss2Json(data, source, lookbackTime);
          if (articles.length > 0) return articles; // Success
      }
      
      // Case 2: AllOrigins (Returns JSON wrapper with string content)
      else if (proxy.name === "AllOrigins") {
          const data = await response.json();
          if (data.contents) {
              const articles = parseXmlContent(data.contents, source, lookbackTime);
              if (articles.length > 0) return articles;
          }
      }
      
      // Case 3: Standard Proxies (Return Raw XML Text)
      else {
          const text = await response.text();
          if (text.includes("<rss") || text.includes("<feed") || text.includes("<?xml")) {
              const articles = parseXmlContent(text, source, lookbackTime);
              if (articles.length > 0) return articles;
          }
      }
    } catch (err) {
      console.warn(`Source ${source.name} failed via ${proxy.name}:`, err);
    }
  }

  console.error(`Failed to fetch ${source.name} from all available proxies.`);
  return [];
};