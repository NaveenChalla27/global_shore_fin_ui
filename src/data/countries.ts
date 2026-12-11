

export type KnownServiceKey = "payroll" | "tax" | "accounting" | "compliance" | "formation" | "advisory";
// Admin-created services may use any key (e.g. "direct-taxation").
export type ServiceKey = KnownServiceKey | (string & {});

export type Service = {
    key: ServiceKey;
    title: string;
    desc?: string;
    items?: string[];
};

export type Stat = {
    num: string;
    label: string;
};

export type Country = {
    code: string;
    name: string;
    short?: string;
    flag?: string;
    status: "active" | "coming-soon";
    eyebrow: string;
    heroTitle: string;
    heroSub: string;
    trustBadges: string[];
    services: Service[];
    stats: Stat[];
    audience?: string[];
};