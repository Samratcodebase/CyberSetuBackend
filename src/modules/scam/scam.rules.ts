export type ScamChannel = "GENERAL" | "SMS" | "WHATSAPP" | "CALL" | "UPI" | "URL";

export type ScamCategory =
  | "PHISHING"
  | "IMPERSONATION"
  | "UPI_PAYMENT"
  | "FRAUD_CALL"
  | "SUSPICIOUS_URL"
  | "REMOTE_ACCESS";

export type RuleFinding = {
  code: string;
  label: string;
  evidence: string;
  severity: "LOW" | "MEDIUM" | "HIGH";
  points: number;
  category?: ScamCategory;
};

type Pattern = {
  code: string;
  label: string;
  regex: RegExp;
  severity: RuleFinding["severity"];
  points: number;
  category?: ScamCategory;
};

const patterns: Pattern[] = [
  {
    code: "OTP_REQUEST",
    label: "Asks for an OTP or verification code",
    regex: /\b(otp|one.?time password|verification code)\b|ওটিপি|ओटीपी/i,
    severity: "HIGH",
    points: 30,
    category: "PHISHING"
  },
  {
    code: "CREDENTIAL_REQUEST",
    label: "Asks for a PIN, password, or card detail",
    regex: /\b(pin|password| cvv|card number)\b/i,
    severity: "HIGH",
    points: 30,
    category: "PHISHING"
  },
  {
    code: "UPI_COLLECT",
    label: "Describes a UPI collect or payment-approval request",
    regex: /(collect request|approve (the )?payment|payment request|কলেক্ট রিকোয়েস্ট|कलेक्ट रिक्वेस्ट)/i,
    severity: "HIGH",
    points: 25,
    category: "UPI_PAYMENT"
  },
  {
    code: "PAY_TO_RECEIVE",
    label: "Asks for a payment in order to receive money",
    regex: /(pay .{0,24}to receive|send money to (get|receive)|refund fee|processing fee|registration fee|টাকা পাঠালে ফেরত|पैसे भेज.{0,16}वापस)/i,
    severity: "HIGH",
    points: 25,
    category: "UPI_PAYMENT"
  },
  {
    code: "URGENT_THREAT",
    label: "Uses urgent threat or account-blocking language",
    regex: /\b(block(ed|ing)?|suspend(ed)?|immediately|urgent|today only|within \d+ hours)\b|অ্যাকাউন্ট বন্ধ|खाता बंद|सिम बंद/i,
    severity: "MEDIUM",
    points: 15
  },
  {
    code: "PAYMENT_PRESSURE",
    label: "Pressures the user to make a payment",
    regex: /\b(pay now|send money|collect request|refund fee|processing fee)\b/i,
    severity: "MEDIUM",
    points: 15,
    category: "UPI_PAYMENT"
  },
  {
    code: "KYC_THREAT",
    label: "Claims KYC or a SIM must be updated immediately",
    regex: /(kyc|know your customer|কেওয়াইসি|केवाईसी|সিম বন্ধ|सिम ब्लॉक)/i,
    severity: "MEDIUM",
    points: 15,
    category: "IMPERSONATION"
  },
  {
    code: "IMPERSONATION",
    label: "Claims to be a bank, police, tax, telecom, or courier authority",
    regex: /\b(sbi|hdfc|icici|paytm|phonepe|google pay|gpay|trai|uidai|aadhaar|aadhar|income tax|customs|courier|police|cbi)\b|পুলিশ|पुलिस|ব্যাংক|बैंक/i,
    severity: "MEDIUM",
    points: 10,
    category: "IMPERSONATION"
  },
  {
    code: "DIGITAL_ARREST",
    label: "Uses arrest or court pressure",
    regex: /\b(digital arrest|arrest warrant|arrested)\b|গ্রেফতার|गिरफ्तार/i,
    severity: "HIGH",
    points: 30,
    category: "FRAUD_CALL"
  },
  {
    code: "REMOTE_ACCESS",
    label: "Mentions a remote-access app or screen sharing",
    regex: /\b(anydesk|teamviewer|quick.?support)\b|share your screen|স্ক্রিন শেয়ার|स्क्रीन शेयर/i,
    severity: "HIGH",
    points: 25,
    category: "REMOTE_ACCESS"
  },
  {
    code: "INSTALL_APP",
    label: "Asks the user to install an app or APK file",
    regex: /\.apk\b|install (this|the) app|অ্যাপ ইনস্টল|ऐप इंस्टॉल/i,
    severity: "HIGH",
    points: 25,
    category: "REMOTE_ACCESS"
  },
  {
    code: "LOTTERY_JOB",
    label: "Offers a prize, lottery, or a job that needs an upfront fee",
    regex: /\b(you have won|lottery|lucky draw|work from home)\b|লটারি|लॉटरी/i,
    severity: "MEDIUM",
    points: 15,
    category: "PHISHING"
  },
  {
    code: "SHORT_LINK",
    label: "Contains a shortened URL",
    regex: /\b(bit\.ly|tinyurl\.com|t\.co|cutt\.ly)\b/i,
    severity: "MEDIUM",
    points: 15,
    category: "SUSPICIOUS_URL"
  },
  {
    code: "WHATSAPP_PRESSURE",
    label: "Pushes the user to forward the message or act immediately",
    regex: /(forwarded many times|this message was forwarded|do not ignore|last chance|শেষ সুযোগ|आखिरी मौका)/i,
    severity: "LOW",
    points: 10,
    category: "PHISHING"
  }
];

const BRANDS: Array<[string, string]> = [
  ["sbi", "State Bank of India"],
  ["hdfc", "HDFC Bank"],
  ["icici", "ICICI Bank"],
  ["paytm", "Paytm"],
  ["phonepe", "PhonePe"],
  ["gpay", "Google Pay"],
  ["bhim", "BHIM"],
  ["uidai", "UIDAI"],
  ["aadhaar", "Aadhaar"],
  ["aadhar", "Aadhaar"],
  ["incometax", "Income Tax"],
  ["whatsapp", "WhatsApp"],
  ["trai", "TRAI"]
];

const OFFICIAL_HOSTS = [
  "sbi.co.in",
  "onlinesbi.sbi",
  "sbi.bank.in",
  "hdfcbank.com",
  "icicibank.com",
  "paytm.com",
  "phonepe.com",
  "uidai.gov.in",
  "incometax.gov.in",
  "whatsapp.com",
  "trai.gov.in",
  "npci.org.in",
  "bhimupi.org.in",
  "rbi.org.in",
  "cybercrime.gov.in"
];

const RISKY_TLDS = [".tk", ".ml", ".ga", ".cf", ".gq", ".zip", ".mov"];
const SENSITIVE_WORDS = ["login", "verify", "kyc", "refund", "otp", "secure", "update", "account"];

function clip(value: string): string {
  const trimmed = value.trim();
  return trimmed.length > 80 ? `${trimmed.slice(0, 77)}...` : trimmed;
}

function uniqueByCode(findings: RuleFinding[]): RuleFinding[] {
  const seen = new Set<string>();
  return findings.filter((finding) => {
    if (seen.has(finding.code)) return false;
    seen.add(finding.code);
    return true;
  });
}

function isOfficialHost(host: string): boolean {
  return OFFICIAL_HOSTS.some((official) => host === official || host.endsWith(`.${official}`));
}

function hostHasBrand(host: string, token: string): boolean {
  return host.split(".").some((label) =>
    label === token ||
    label.startsWith(`${token}-`) ||
    label.endsWith(`-${token}`) ||
    label.includes(`-${token}-`)
  );
}

export function inspectText(text: string): RuleFinding[] {
  const findings: RuleFinding[] = [];
  for (const pattern of patterns) {
    const match = text.match(pattern.regex);
    if (!match?.[0]) continue;
    findings.push({
      code: pattern.code,
      label: pattern.label,
      evidence: clip(match[0]),
      severity: pattern.severity,
      points: pattern.points,
      category: pattern.category
    });
  }

  for (const rawUrl of extractUrls(text)) {
    try {
      findings.push(...inspectUrl(rawUrl));
    } catch {
      findings.push({
        code: "UNREADABLE_URL",
        label: "Contains a link that could not be read safely",
        evidence: clip(rawUrl),
        severity: "LOW",
        points: 5,
        category: "SUSPICIOUS_URL"
      });
    }
  }

  return uniqueByCode(findings);
}

export function inspectUrl(rawUrl: string): RuleFinding[] {
  const findings: RuleFinding[] = [];
  const parsed = new URL(rawUrl);
  const host = parsed.hostname.toLowerCase();

  if (parsed.protocol !== "https:") {
    findings.push({
      code: "NO_HTTPS",
      label: "Website does not use HTTPS",
      evidence: `URL protocol is ${parsed.protocol}`,
      severity: "MEDIUM",
      points: 15,
      category: "SUSPICIOUS_URL"
    });
  }

  if (host.startsWith("xn--")) {
    findings.push({
      code: "PUNYCODE_DOMAIN",
      label: "Domain uses internationalised encoding that can hide lookalike letters",
      evidence: host,
      severity: "MEDIUM",
      points: 20,
      category: "SUSPICIOUS_URL"
    });
  }

  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(host)) {
    findings.push({
      code: "IP_HOST",
      label: "Link points at a numeric address instead of a normal website name",
      evidence: host,
      severity: "HIGH",
      points: 25,
      category: "SUSPICIOUS_URL"
    });
  }

  if (RISKY_TLDS.some((tld) => host.endsWith(tld))) {
    findings.push({
      code: "RISKY_TLD",
      label: "Domain ending is often used for throwaway scam sites",
      evidence: host,
      severity: "MEDIUM",
      points: 15,
      category: "SUSPICIOUS_URL"
    });
  }

  if (host.split(".").length >= 5) {
    findings.push({
      code: "DEEP_SUBDOMAIN",
      label: "Domain has an unusually deep subdomain structure",
      evidence: host,
      severity: "LOW",
      points: 10,
      category: "SUSPICIOUS_URL"
    });
  }

  if (parsed.username || parsed.password) {
    findings.push({
      code: "URL_CREDENTIALS",
      label: "URL contains embedded credentials",
      evidence: "Username or password component found in URL",
      severity: "HIGH",
      points: 30,
      category: "PHISHING"
    });
  }

  if (!isOfficialHost(host)) {
    const brand = BRANDS.find(([token]) => hostHasBrand(host, token));
    if (brand) {
      findings.push({
        code: "LOOKALIKE_DOMAIN",
        label: `Domain name resembles ${brand[1]}, but this check cannot confirm who owns it`,
        evidence: host,
        severity: "HIGH",
        points: 25,
        category: "IMPERSONATION"
      });
    }

    const haystack = `${host}${parsed.pathname.toLowerCase()}`;
    const sensitive = SENSITIVE_WORDS.find((word) => haystack.includes(word));
    if (sensitive) {
      findings.push({
        code: "URL_SENSITIVE_WORDS",
        label: "Link text uses words often seen on fake login or refund pages",
        evidence: sensitive,
        severity: "MEDIUM",
        points: 10,
        category: "PHISHING"
      });
    }
  }

  return findings;
}

function extractUrls(text: string): string[] {
  const matches = text.match(/\b(?:https?:\/\/|www\.)[^\s<>"']+/gi) ?? [];
  return matches.map((url) => {
    const trimmed = url.replace(/[),.;]+$/g, "");
    return trimmed.startsWith("www.") ? `https://${trimmed}` : trimmed;
  });
}
