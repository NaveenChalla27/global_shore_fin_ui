import {useEffect, useState} from "react";
import shared from "../styles/shared.module.css";
import styles from "./AdminPage.module.css";
import {fetchCountries, updateCountry} from "../api/countries";
import type {Country, Service} from "../data/countries";

const lines = (v: string) => v.split("\n").map((s) => s.trim()).filter(Boolean);

const cat = (key: string, title: string, desc: string, items: string[]): Service => ({key, title, desc, items});

// Starting point for India, created from the admin page (edit freely before saving).
const INDIA_TEMPLATE: Partial<Country> = {
    heroSub:
        "Comprehensive accounting, taxation, financial management and regulatory compliance support tailored to individuals, professionals and businesses.",
    services: [
        cat("accounting", "Accounting & Financial Reporting",
            "Reliable accounting and financial reporting support to maintain accurate financial records and facilitate informed decision-making.",
            ["Accounting and Bookkeeping", "Preparation of Financial Statements", "Cash Flow Statement Preparation",
                "Accounts Payable and Receivable Management", "Bank and Ledger Reconciliation", "Payroll Management",
                "Fixed Asset Accounting", "Inventory Accounting and Valuation", "Financial Statement Consolidation",
                "Management Information System (MIS) Reporting", "Accounting Standards (AS, Ind AS & IFRS) Support"]),
        cat("direct-tax", "Direct Taxation",
            "Comprehensive taxation support for individuals and businesses to facilitate tax compliance and efficient tax management.",
            ["Income Tax Return Preparation and Filing Support", "Income Tax Computation", "Tax Planning",
                "Capital Gains Computation", "Advance Tax Computation", "TDS and TCS Compliance",
                "Income Tax Notice and Assessment Assistance", "NRI Taxation", "International Taxation Support",
                "Transfer Pricing Documentation", "ESOP Taxation"]),
        cat("indirect-tax", "Indirect Taxation",
            "Comprehensive GST compliance and documentation support for businesses and professionals.",
            ["GST Registration, Amendment and Cancellation", "GST Return Preparation and Filing Support", "GST Reconciliation",
                "Input Tax Credit Reconciliation", "GST Refund Assistance", "GST Notice and Assessment Assistance",
                "E-Invoicing and E-Way Bill Compliance", "GST Annual Return Preparation",
                "GST Classification and Documentation Support"]),
        cat("financial-planning", "Financial Planning & Management",
            "Financial management solutions to support effective resource utilisation, financial stability and informed decision-making.",
            ["Financial Planning and Budgeting", "Financial Forecasting", "Financial Modelling and Projections",
                "Cash Flow Management", "Working Capital Management", "Treasury Management", "Debt Management",
                "Financial Performance Analysis", "Capital Budgeting", "Variance Analysis", "Financial Feasibility Analysis",
                "Project Finance Support", "Loan Documentation and CMA Data Preparation"]),
        cat("registration", "Business Registration & Regulatory Compliance",
            "Documentation and compliance assistance for establishing and managing businesses in accordance with applicable regulatory requirements.",
            ["Company and LLP Incorporation Assistance", "Partnership Firm Registration Assistance", "MSME / Udyam Registration",
                "Startup India Registration Assistance", "ROC Filing Assistance", "Annual Compliance Support",
                "PF and ESI Compliance Assistance", "Professional Tax Compliance", "FEMA Compliance Support",
                "Statutory Compliance Calendar Management", "Business Closure Documentation Support"]),
        cat("individual", "Individual Financial Services",
            "Personalised financial support for salaried individuals, professionals, freelancers, entrepreneurs and NRIs.",
            ["Personal Financial Planning", "Income and Expenditure Management", "Retirement Financial Planning",
                "Personal Cash Flow Management", "Net Worth Statement Preparation", "Personal Loan Documentation",
                "Property Transaction Taxation Support", "Foreign Income and Remittance Documentation",
                "Personal Financial Record Management"]),
    ],
    audience: ["Salaried Individuals", "Independent Professionals", "Freelancers", "Non-Resident Indians (NRIs)",
        "Sole Proprietorships", "Partnership Firms", "Limited Liability Partnerships (LLPs)",
        "Private and Public Limited Companies", "Startups and Entrepreneurs", "Micro, Small and Medium Enterprises (MSMEs)"],
};

export default function AdminCountries() {
    const [countries, setCountries] = useState<Country[] | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [editing, setEditing] = useState<string | null>(null);

    useEffect(() => {
        fetchCountries().then(setCountries).catch((e) => setError((e as Error).message));
    }, []);

    const save = async (code: string, patch: Partial<Country>) => {
        setError(null);
        try {
            const next = await updateCountry(code, patch);
            setCountries((list) => (list ?? []).map((c) => (c.code === code ? next : c)));
            return true;
        } catch (e) {
            setError((e as Error).message);
            return false;
        }
    };

    if (error && !countries) return <div className={styles.error}>Error: {error}</div>;
    if (!countries) return <div className={styles.loading}>Loading…</div>;

    return (
        <div>
            {error && <div className={styles.error}>Error: {error}</div>}
            <table className={styles.table}>
                <thead>
                    <tr><th>Country</th><th>Status</th><th>Services</th><th /></tr>
                </thead>
                <tbody>
                    {countries.map((c) => (
                        <tr key={c.code}>
                            <td>{c.flag} {c.name}</td>
                            <td><span className={styles.badge}>{c.status}</span></td>
                            <td>{c.services.length}</td>
                            <td>
                                <button type="button" className={styles.refresh}
                                    onClick={() => save(c.code, {status: c.status === "active" ? "coming-soon" : "active"})}>
                                    {c.status === "active" ? "Disable" : "Enable"}
                                </button>{" "}
                                <button type="button" className={styles.refresh}
                                    onClick={() => setEditing(editing === c.code ? null : c.code)}>
                                    {editing === c.code ? "Close" : "Edit"}
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {countries.filter((c) => c.code === editing).map((c) => (
                <CountryEditor key={c.code} country={c} onSave={(p) => save(c.code, p)} />
            ))}
        </div>
    );
}

function CountryEditor({country, onSave}: {country: Country; onSave: (p: Partial<Country>) => Promise<boolean>}) {
    const [heroSub, setHeroSub] = useState(country.heroSub);
    const [eyebrow, setEyebrow] = useState(country.eyebrow);
    const [heroTitle, setHeroTitle] = useState(country.heroTitle);
    const [badges, setBadges] = useState((country.trustBadges ?? []).join("\n"));
    const [stats, setStats] = useState((country.stats ?? []).map((x) => `${x.num} | ${x.label}`).join("\n"));
    const [services, setServices] = useState<Service[]>(country.services);
    const [audience, setAudience] = useState((country.audience ?? []).join("\n"));
    const [saved, setSaved] = useState(false);

    const patch = (i: number, p: Partial<Service>) =>
        setServices((l) => l.map((s, j) => (j === i ? {...s, ...p} : s)));

    return (
        <div className={styles.editor}>
            <h2>{country.flag} {country.name} content</h2>
            {country.code === "IN" && (
                <div className={styles.field}>
                    <button type="button" className={styles.refresh} onClick={() => {
                        setHeroSub(INDIA_TEMPLATE.heroSub!);
                        setServices(INDIA_TEMPLATE.services!);
                        setAudience(INDIA_TEMPLATE.audience!.join("\n"));
                    }}>
                        Load India services template
                    </button>
                </div>
            )}
            <label className={styles.field}>
                <span>Hero eyebrow</span>
                <input value={eyebrow} onChange={(e) => setEyebrow(e.target.value)} />
            </label>
            <label className={styles.field}>
                <span>Hero title</span>
                <textarea rows={2} value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} />
            </label>
            <label className={styles.field}>
                <span>Hero subtitle</span>
                <textarea rows={2} value={heroSub} onChange={(e) => setHeroSub(e.target.value)} />
            </label>
            {services.map((s, i) => (
                <div key={i} className={styles.svcCard}>
                    <div className={styles.svcHead}>
                        <span>Service {i + 1}</span>
                        <button type="button" className={styles.refresh}
                            onClick={() => setServices((l) => l.filter((_, j) => j !== i))}>Remove</button>
                    </div>
                    <div className={styles.fieldRow}>
                        <label className={styles.field}>
                            <span>Key</span>
                            <input value={s.key} onChange={(e) => patch(i, {key: e.target.value})} />
                        </label>
                        <label className={styles.field}>
                            <span>Title</span>
                            <input value={s.title} onChange={(e) => patch(i, {title: e.target.value})} />
                        </label>
                    </div>
                    <label className={styles.field}>
                        <span>Description</span>
                        <textarea rows={2} value={s.desc ?? ""} onChange={(e) => patch(i, {desc: e.target.value})} />
                    </label>
                    <label className={styles.field}>
                        <span>Items (one per line)</span>
                        <textarea rows={6} value={(s.items ?? []).join("\n")}
                            onChange={(e) => patch(i, {items: e.target.value.split("\n")})}
                            onBlur={() => patch(i, {items: lines((s.items ?? []).join("\n"))})} />
                    </label>
                </div>
            ))}
            <div className={styles.field}>
                <button type="button" className={styles.refresh}
                    onClick={() => setServices((l) => [...l, {key: `service-${l.length + 1}`, title: "", desc: "", items: []}])}>
                    + Add service
                </button>
            </div>
            <label className={styles.field}>
                <span>Trust badges (one per line)</span>
                <textarea rows={4} value={badges} onChange={(e) => setBadges(e.target.value)} />
            </label>
            <label className={styles.field}>
                <span>Stats (one per line: value | label)</span>
                <textarea rows={4} value={stats} onChange={(e) => setStats(e.target.value)} />
            </label>
            <label className={styles.field}>
                <span>Who we serve (one per line)</span>
                <textarea rows={6} value={audience} onChange={(e) => setAudience(e.target.value)} />
            </label>
            <div className={styles.actions}>
                <button type="button" className={shared.btnPrimary}
                    disabled={services.some((s) => !s.key.trim() || !s.title.trim())}
                    onClick={async () => setSaved(await onSave({
                        eyebrow, heroTitle, heroSub, services, audience: lines(audience), trustBadges: lines(badges),
                        stats: lines(stats).map((l) => {
                            const [num, ...rest] = l.split("|");
                            return {num: num.trim(), label: rest.join("|").trim()};
                        }),
                    }))}>
                    Save
                </button>
                {saved && <span className={styles.muted}>Saved.</span>}
            </div>
        </div>
    );
}
