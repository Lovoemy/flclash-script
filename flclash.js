// FlClash 覆写脚本：国内直连，国外走代理（高德地图域名强制直连）
// 用法：先在 FlClash 里用订阅链接添加配置，再把本脚本设为该配置的覆写脚本。
// 脚本不含订阅链接，节点全部来自你已导入的订阅，订阅刷新后自动重新套用。
function main(config) {
  const proxies = (config.proxies || []).map((p) => p.name).filter(Boolean);
  if (proxies.length === 0) return config;

  config.mode = "rule";
  config.ipv6 = false;
  config["unified-delay"] = true;
  config["tcp-concurrent"] = true;

  config.dns = Object.assign({}, config.dns, {
    enable: true,
    ipv6: false,
    "enhanced-mode": "fake-ip",
    "fake-ip-range": "198.18.0.1/16",
    "fake-ip-filter": ["*.lan", "*.local", "+.msftconnecttest.com", "+.msftncsi.com"],
    "default-nameserver": ["223.5.5.5", "119.29.29.29"],
    nameserver: ["https://dns.alidns.com/dns-query", "https://doh.pub/dns-query"],
    fallback: ["https://dns.google/dns-query", "https://cloudflare-dns.com/dns-query"],
    "fallback-filter": { geoip: true, "geoip-code": "CN" },
  });

  config["proxy-groups"] = [
    {
      name: "PROXY",
      type: "select",
      proxies: ["AUTO", ...proxies, "DIRECT"],
    },
    {
      name: "AUTO",
      type: "smart",
      proxies: proxies,
      url: "https://www.gstatic.com/generate_204",
      interval: 300,
      tolerance: 50,
    },
  ];

  config.rules = [
    "DOMAIN-SUFFIX,amap.com,DIRECT",
    "DOMAIN-SUFFIX,autonavi.com,DIRECT",
    "GEOSITE,private,DIRECT",
    "GEOSITE,cn,DIRECT",
    "GEOIP,private,DIRECT,no-resolve",
    "GEOIP,CN,DIRECT",
    "MATCH,PROXY",
  ];

  return config;
}
