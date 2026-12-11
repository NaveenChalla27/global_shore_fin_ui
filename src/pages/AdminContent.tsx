import {useEffect, useState, type ReactNode} from "react";
import shared from "../styles/shared.module.css";
import styles from "./AdminPage.module.css";
import {useCountry} from "../context/CountryContext";
import {
    deletePost,
    deleteReview,
    deleteTestimonial,
    fetchAllReviews,
    fetchContacts,
    fetchPosts,
    fetchServiceCatalog,
    fetchTestimonials,
    saveContacts,
    savePost,
    saveServiceCategories,
    saveTestimonial,
    setReviewStatus,
    type Contacts,
    type Faq,
    type Post,
    type Review,
    type ServiceCategory,
    type ServiceDetail,
    type Testimonial,
} from "../api/countries";

const lines = (v: string) =>
    v
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
const slugify = (v: string) =>
    v
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function Field({label, children}: {label: string; children: ReactNode}) {
    return (
        <label className={styles.field}>
            <span>{label}</span>
            {children}
        </label>
    );
}

function Msg({err, ok}: {err: string | null; ok?: string | null}) {
    if (err) return <div className={styles.error}>Error: {err}</div>;
    return ok ? <span className={styles.muted}>{ok}</span> : null;
}

/** Runs an async action, tracking error / saved state. */
function useAction() {
    const [err, setErr] = useState<string | null>(null);
    const [ok, setOk] = useState<string | null>(null);
    const run = async (fn: () => Promise<unknown>, okText = "Saved.") => {
        setErr(null);
        setOk(null);
        try {
            await fn();
            setOk(okText);
            return true;
        } catch (e) {
            setErr((e as Error).message);
            return false;
        }
    };
    return {err, ok, run};
}

// ---------------------------------------------------------------- Contacts
export function AdminContacts() {
    const {country} = useCountry();
    const [c, setC] = useState<Contacts | null>(null);
    const {err, ok, run} = useAction();

    useEffect(() => {
        setC(null);
        fetchContacts(undefined, country.code)
        .then(setC)
        .catch(() => setC({}));
    }, [country.code]);

    if (!c) return <div className={styles.loading}>Loading…</div>;
    const set = (p: Partial<Contacts>) => setC({...c, ...p});
    const soc = c.socials ?? {};

    return (
        <div className={styles.editor}>
            <h2>
                {country.flag} {country.name} contact details
            </h2>
            <p className={styles.muted}>
                Shown in the site header and footer. Switch country using the selector in the header.
            </p>
            <div className={styles.fieldRow}>
                <Field label="Phone">
                    <input value={c.phone ?? ""} onChange={(e) => set({phone: e.target.value})} />
                </Field>
                <Field label="Phone link (tel:…)">
                    <input value={c.phoneHref ?? ""} onChange={(e) => set({phoneHref: e.target.value})} />
                </Field>
            </div>
            <div className={styles.fieldRow}>
                <Field label="Email">
                    <input value={c.email ?? ""} onChange={(e) => set({email: e.target.value})} />
                </Field>
                <Field label="Email link (mailto:…)">
                    <input value={c.emailHref ?? ""} onChange={(e) => set({emailHref: e.target.value})} />
                </Field>
            </div>
            <div className={styles.fieldRow}>
                <Field label="Hours">
                    <input value={c.hours ?? ""} onChange={(e) => set({hours: e.target.value})} />
                </Field>
                <Field label="WhatsApp number">
                    <input value={c.whatsapp ?? ""} onChange={(e) => set({whatsapp: e.target.value})} />
                </Field>
            </div>
            <Field label="Address">
                <input value={c.address ?? ""} onChange={(e) => set({address: e.target.value})} />
            </Field>
            <div className={styles.fieldRow}>
                <Field label="LinkedIn">
                    <input
                        value={soc.linkedin ?? ""}
                        onChange={(e) => set({socials: {...soc, linkedin: e.target.value}})}
                    />
                </Field>
                <Field label="Twitter">
                    <input
                        value={soc.twitter ?? ""}
                        onChange={(e) => set({socials: {...soc, twitter: e.target.value}})}
                    />
                </Field>
            </div>
            <Field label="Instagram">
                <input
                    value={soc.instagram ?? ""}
                    onChange={(e) => set({socials: {...soc, instagram: e.target.value}})}
                />
            </Field>
            <div className={styles.actions}>
                <button
                    type="button"
                    className={shared.btnPrimary}
                    onClick={() => run(() => saveContacts(country.code, c))}
                >
                    Save
                </button>
                <Msg err={err} ok={ok} />
            </div>
        </div>
    );
}

// ------------------------------------------------------------- Blog posts
type PostRow = Post & {country?: string | null};
const blankPost = (): PostRow => ({slug: "", title: "", tag: "", excerpt: "", image: "", body: "", country: ""});

export function AdminPosts() {
    const {country} = useCountry();
    const [posts, setPosts] = useState<PostRow[] | null>(null);
    const [edit, setEdit] = useState<{post: PostRow; isNew: boolean} | null>(null);
    const {err, ok, run} = useAction();
    const load = () =>
        fetchPosts(undefined, country.code)
        .then((l) => setPosts(l as PostRow[]))
        .catch(() => setPosts([]));
    useEffect(() => {
        setPosts(null);
        setEdit(null);
        void load();
    }, [country.code]); // eslint-disable-line react-hooks/exhaustive-deps

    if (!posts) return <div className={styles.loading}>Loading…</div>;

    if (edit) {
        const p = edit.post;
        const set = (x: Partial<PostRow>) => setEdit({...edit, post: {...p, ...x}});
        return (
            <div className={styles.editor}>
                <h2>
                    {edit.isNew ? "New blog post" : "Edit blog post"} · {country.flag} {country.name}
                </h2>
                <Field label="Title">
                    <input
                        value={p.title}
                        onChange={(e) =>
                            set({title: e.target.value, ...(edit.isNew ? {slug: slugify(e.target.value)} : {})})
                        }
                    />
                </Field>
                <div className={styles.fieldRow}>
                    <Field label="Slug (URL)">
                        <input
                            value={p.slug}
                            disabled={!edit.isNew}
                            onChange={(e) => set({slug: slugify(e.target.value)})}
                        />
                    </Field>
                    <Field label="Tag">
                        <input value={p.tag} onChange={(e) => set({tag: e.target.value})} />
                    </Field>
                </div>
                <div className={styles.fieldRow}>
                    <Field label="Country">
                        <input value={country.name} disabled />
                    </Field>
                    <Field label="Published (YYYY-MM-DD)">
                        <input value={p.publishedAt ?? ""} onChange={(e) => set({publishedAt: e.target.value})} />
                    </Field>
                </div>
                <Field label="Image URL">
                    <input value={p.image ?? ""} onChange={(e) => set({image: e.target.value})} />
                </Field>
                <Field label="Excerpt">
                    <textarea rows={2} value={p.excerpt ?? ""} onChange={(e) => set({excerpt: e.target.value})} />
                </Field>
                <Field label="Body">
                    <textarea rows={12} value={p.body ?? ""} onChange={(e) => set({body: e.target.value})} />
                </Field>
                <div className={styles.actions}>
                    <button
                        type="button"
                        className={shared.btnPrimary}
                        disabled={!p.slug || !p.title}
                        onClick={async () => {
                            if (await run(() => savePost({...p, country: country.code}, edit.isNew))) {
                                setEdit(null);
                                void load();
                            }
                        }}
                    >
                        Save
                    </button>
                    <button type="button" className={styles.refresh} onClick={() => setEdit(null)}>
                        Cancel
                    </button>
                    <Msg err={err} />
                </div>
            </div>
        );
    }

    return (
        <div>
            <div className={styles.toolbar}>
                <button
                    type="button"
                    className={shared.btnPrimary}
                    onClick={() => setEdit({post: {...blankPost(), country: country.code}, isNew: true})}
                >
                    + New post
                </button>
                <Msg err={err} ok={ok} />
            </div>
            <table className={styles.table}>
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>Tag</th>
                        <th>Published</th>
                        <th />
                    </tr>
                </thead>
                <tbody>
                    {posts.length === 0 && (
                        <tr>
                            <td colSpan={4} className={styles.empty}>
                                No posts for {country.name}.
                            </td>
                        </tr>
                    )}
                    {posts.map((p) => (
                        <tr key={p.slug}>
                            <td>{p.title}</td>
                            <td>{p.tag}</td>
                            <td>{p.publishedAt}</td>
                            <td>
                                <button
                                    type="button"
                                    className={styles.refresh}
                                    onClick={() => setEdit({post: {...p}, isNew: false})}
                                >
                                    Edit
                                </button>{" "}
                                <button
                                    type="button"
                                    className={styles.refresh}
                                    onClick={() =>
                                        confirm(`Delete "${p.title}"?`) &&
                                        run(() => deletePost(p.slug), "Deleted.").then(load)
                                    }
                                >
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

// ----------------------------------------------------------- Testimonials
const blankTestimonial = (): Testimonial => ({
    id: "",
    text: "",
    name: "",
    meta: "",
    initials: "",
    rating: 5,
    country: "",
});

export function AdminTestimonials() {
    const {country} = useCountry();
    const [items, setItems] = useState<Testimonial[] | null>(null);
    const [edit, setEdit] = useState<{t: Testimonial; isNew: boolean} | null>(null);
    const {err, ok, run} = useAction();
    const load = () => fetchTestimonials(undefined, country.code).then(setItems);
    useEffect(() => {
        setItems(null);
        setEdit(null);
        void load();
    }, [country.code]); // eslint-disable-line react-hooks/exhaustive-deps

    if (!items) return <div className={styles.loading}>Loading…</div>;

    if (edit) {
        const t = edit.t;
        const set = (x: Partial<Testimonial>) => setEdit({...edit, t: {...t, ...x}});
        return (
            <div className={styles.editor}>
                <h2>
                    {edit.isNew ? "New testimonial" : "Edit testimonial"} · {country.flag} {country.name}
                </h2>
                <Field label="Quote">
                    <textarea rows={4} value={t.text} onChange={(e) => set({text: e.target.value})} />
                </Field>
                <div className={styles.fieldRow}>
                    <Field label="Name">
                        <input
                            value={t.name}
                            onChange={(e) =>
                                set({
                                    name: e.target.value,
                                    initials: e.target.value
                                    .split(/\s+/)
                                    .map((w) => w[0] ?? "")
                                    .join("")
                                    .slice(0, 2)
                                    .toUpperCase(),
                                })
                            }
                        />
                    </Field>
                    <Field label="Detail (location · service)">
                        <input value={t.meta} onChange={(e) => set({meta: e.target.value})} />
                    </Field>
                </div>
                <div className={styles.fieldRow}>
                    <Field label="Rating (1-5)">
                        <input
                            type="number"
                            min={1}
                            max={5}
                            value={t.rating}
                            onChange={(e) => set({rating: Number(e.target.value)})}
                        />
                    </Field>
                    <Field label="Country">
                        <input value={country.name} disabled />
                    </Field>
                </div>
                <div className={styles.actions}>
                    <button
                        type="button"
                        className={shared.btnPrimary}
                        disabled={!t.text || !t.name}
                        onClick={async () => {
                            const body = {
                                ...t,
                                country: country.code,
                                id: edit.isNew ? undefined : t.id,
                            } as Testimonial;
                            if (await run(() => saveTestimonial(body, edit.isNew))) {
                                setEdit(null);
                                void load();
                            }
                        }}
                    >
                        Save
                    </button>
                    <button type="button" className={styles.refresh} onClick={() => setEdit(null)}>
                        Cancel
                    </button>
                    <Msg err={err} />
                </div>
            </div>
        );
    }

    return (
        <div>
            <div className={styles.toolbar}>
                <button
                    type="button"
                    className={shared.btnPrimary}
                    onClick={() => setEdit({t: {...blankTestimonial(), country: country.code}, isNew: true})}
                >
                    + New testimonial
                </button>
                <Msg err={err} ok={ok} />
            </div>
            <table className={styles.table}>
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Quote</th>
                        <th>Rating</th>
                        <th />
                    </tr>
                </thead>
                <tbody>
                    {items.length === 0 && (
                        <tr>
                            <td colSpan={4} className={styles.empty}>
                                No testimonials for {country.name}.
                            </td>
                        </tr>
                    )}
                    {items.map((t) => (
                        <tr key={t.id}>
                            <td>{t.name}</td>
                            <td>
                                {t.text.slice(0, 80)}
                                {t.text.length > 80 ? "…" : ""}
                            </td>
                            <td>{t.rating}</td>
                            <td>
                                <button
                                    type="button"
                                    className={styles.refresh}
                                    onClick={() => setEdit({t: {...t}, isNew: false})}
                                >
                                    Edit
                                </button>{" "}
                                <button
                                    type="button"
                                    className={styles.refresh}
                                    onClick={() =>
                                        confirm(`Delete testimonial from ${t.name}?`) &&
                                        run(() => deleteTestimonial(t.id), "Deleted.").then(load)
                                    }
                                >
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

// ---------------------------------------------------------------- Reviews
export function AdminReviews() {
    const {country} = useCountry();
    const [all, setAll] = useState<Review[] | null>(null);
    const {err, run} = useAction();
    const load = () =>
        fetchAllReviews()
        .then(setAll)
        .catch(() => setAll([]));
    useEffect(() => {
        void load();
    }, []);
    if (!all) return <div className={styles.loading}>Loading…</div>;
    const items = all.filter((r) => (r.country ?? "").toUpperCase() === country.code.toUpperCase());

    return (
        <div>
            <p className={styles.muted}>
                Reviews for {country.flag} {country.name}. Only approved reviews appear on the site.
            </p>
            <Msg err={err} />
            <table className={styles.table}>
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Name</th>
                        <th>Rating</th>
                        <th>Review</th>
                        <th>Status</th>
                        <th />
                    </tr>
                </thead>
                <tbody>
                    {items.length === 0 && (
                        <tr>
                            <td colSpan={6} className={styles.empty}>
                                No reviews for {country.name}.
                            </td>
                        </tr>
                    )}
                    {items.map((r) => (
                        <tr key={r.id}>
                            <td>{r.createdAt?.slice(0, 10)}</td>
                            <td>{r.name}</td>
                            <td>{r.rating}</td>
                            <td>
                                {r.title ? <b>{r.title}: </b> : null}
                                {r.text}
                            </td>
                            <td>
                                <span className={styles.badge}>{r.status}</span>
                            </td>
                            <td>
                                {r.status !== "approved" && (
                                    <button
                                        type="button"
                                        className={styles.refresh}
                                        onClick={() =>
                                            run(() => setReviewStatus(r.id, "approved"), "Updated.").then(load)
                                        }
                                    >
                                        Approve
                                    </button>
                                )}{" "}
                                {r.status !== "rejected" && (
                                    <button
                                        type="button"
                                        className={styles.refresh}
                                        onClick={() =>
                                            run(() => setReviewStatus(r.id, "rejected"), "Updated.").then(load)
                                        }
                                    >
                                        Reject
                                    </button>
                                )}{" "}
                                <button
                                    type="button"
                                    className={styles.refresh}
                                    onClick={() =>
                                        confirm("Delete this review?") &&
                                        run(() => deleteReview(r.id), "Deleted.").then(load)
                                    }
                                >
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

// -------------------------------------------------------- Service catalog
const faqsToText = (f: Faq[]) => f.map((x) => `${x.q} :: ${x.a}`).join("\n");
const textToFaqs = (v: string): Faq[] =>
    lines(v).map((l) => {
        const i = l.indexOf("::");
        return i === -1 ? {q: l, a: ""} : {q: l.slice(0, i).trim(), a: l.slice(i + 2).trim()};
    });

export function AdminServiceCatalog() {
    const {country} = useCountry();
    const [cats, setCats] = useState<ServiceCategory[] | null>(null);
    const [custom, setCustom] = useState(true);
    const {err, ok, run} = useAction();
    useEffect(() => {
        setCats(null);
        fetchServiceCatalog(undefined, country.code)
        .then((r) => {
            setCats(r.categories);
            setCustom(r.custom);
        })
        .catch(() => setCats([]));
    }, [country.code]);
    if (!cats) return <div className={styles.loading}>Loading…</div>;

    // Turn the country's home-page cards into catalog categories (each bullet becomes a service page).
    const buildFromCards = () => {
        if (cats.length > 0 && !confirm("Replace the catalog below with one built from this country's service cards?"))
            return;
        setCats(
            country.services.map((card) => ({
                slug: slugify(card.key),
                name: card.title,
                blurb: card.desc ?? "",
                services: (card.items ?? []).map((name) => ({
                    slug: `${slugify(country.code)}-${slugify(card.key)}-${slugify(name)}`,
                    name,
                    category: card.title,
                    categorySlug: slugify(card.key),
                    benefit: card.desc ?? "",
                    description: `${name} — part of our ${card.title} services in ${country.name}. Edit this text to describe the service.`,
                    whoFor: [],
                    includes: [],
                    whyChoose: [],
                    faqs: [],
                })),
            }))
        );
    };

    const setCat = (i: number, p: Partial<ServiceCategory>) =>
        setCats(cats.map((c, j) => (j === i ? {...c, ...p} : c)));
    const setSvc = (i: number, k: number, p: Partial<ServiceDetail>) =>
        setCat(i, {services: cats[i].services.map((s, j) => (j === k ? {...s, ...p} : s))});

    return (
        <div className={styles.editor}>
            <h2>
                {country.flag} {country.name} services catalog
            </h2>
            <p className={styles.muted}>
                Powers the Services menu, the footer and the /services pages for {country.name} only. Switch country
                using the selector in the header.
            </p>
            {!custom && (
                <div className={styles.error} style={{background: "#fffaeb", color: "#93370d", borderColor: "#fedf89"}}>
                    {country.name} has no catalog of its own yet, so visitors currently see the default (US) catalog.
                    Edit and save to create one just for {country.name}.
                </div>
            )}
            <div className={styles.field}>
                <button type="button" className={styles.refresh} onClick={buildFromCards}>
                    Build from {country.name} service cards
                </button>
            </div>
            {cats.map((c, i) => (
                <div key={i} className={styles.svcCard}>
                    <div className={styles.svcHead}>
                        <span>Category {i + 1}</span>
                        <button
                            type="button"
                            className={styles.refresh}
                            onClick={() =>
                                confirm(`Remove category "${c.name}" and its services?`) &&
                                setCats(cats.filter((_, j) => j !== i))
                            }
                        >
                            Remove category
                        </button>
                    </div>
                    <div className={styles.fieldRow}>
                        <Field label="Name">
                            <input value={c.name} onChange={(e) => setCat(i, {name: e.target.value})} />
                        </Field>
                        <Field label="Slug">
                            <input value={c.slug} onChange={(e) => setCat(i, {slug: slugify(e.target.value)})} />
                        </Field>
                    </div>
                    <Field label="Short description">
                        <textarea rows={2} value={c.blurb ?? ""} onChange={(e) => setCat(i, {blurb: e.target.value})} />
                    </Field>

                    {c.services.map((s, k) => (
                        <details key={k} className={styles.svcCard} style={{background: "#fff"}}>
                            <summary style={{cursor: "pointer", fontWeight: 600}}>{s.name || "(new service)"}</summary>
                            <div style={{marginTop: 12}}>
                                <div className={styles.fieldRow}>
                                    <Field label="Name">
                                        <input value={s.name} onChange={(e) => setSvc(i, k, {name: e.target.value})} />
                                    </Field>
                                    <Field label="Slug">
                                        <input
                                            value={s.slug}
                                            onChange={(e) => setSvc(i, k, {slug: slugify(e.target.value)})}
                                        />
                                    </Field>
                                </div>
                                <Field label="Benefit (one line)">
                                    <input
                                        value={s.benefit}
                                        onChange={(e) => setSvc(i, k, {benefit: e.target.value})}
                                    />
                                </Field>
                                <Field label="Description">
                                    <textarea
                                        rows={3}
                                        value={s.description}
                                        onChange={(e) => setSvc(i, k, {description: e.target.value})}
                                    />
                                </Field>
                                <Field label="Who it's for (one per line)">
                                    <textarea
                                        rows={4}
                                        defaultValue={s.whoFor.join("\n")}
                                        onBlur={(e) => setSvc(i, k, {whoFor: lines(e.target.value)})}
                                    />
                                </Field>
                                <Field label="What's included (one per line)">
                                    <textarea
                                        rows={5}
                                        defaultValue={s.includes.join("\n")}
                                        onBlur={(e) => setSvc(i, k, {includes: lines(e.target.value)})}
                                    />
                                </Field>
                                <Field label="Why choose us (one per line)">
                                    <textarea
                                        rows={4}
                                        defaultValue={s.whyChoose.join("\n")}
                                        onBlur={(e) => setSvc(i, k, {whyChoose: lines(e.target.value)})}
                                    />
                                </Field>
                                <Field label="FAQs (one per line: Question :: Answer)">
                                    <textarea
                                        rows={5}
                                        defaultValue={faqsToText(s.faqs)}
                                        onBlur={(e) => setSvc(i, k, {faqs: textToFaqs(e.target.value)})}
                                    />
                                </Field>
                                <button
                                    type="button"
                                    className={styles.refresh}
                                    onClick={() => setCat(i, {services: c.services.filter((_, j) => j !== k)})}
                                >
                                    Remove service
                                </button>
                            </div>
                        </details>
                    ))}
                    <button
                        type="button"
                        className={styles.refresh}
                        onClick={() =>
                            setCat(i, {
                                services: [
                                    ...c.services,
                                    {
                                        slug: "",
                                        name: "",
                                        category: c.name,
                                        categorySlug: c.slug,
                                        benefit: "",
                                        description: "",
                                        whoFor: [],
                                        includes: [],
                                        whyChoose: [],
                                        faqs: [],
                                    },
                                ],
                            })
                        }
                    >
                        + Add service
                    </button>
                </div>
            ))}
            <div className={styles.field}>
                <button
                    type="button"
                    className={styles.refresh}
                    onClick={() => setCats([...cats, {slug: "", name: "", blurb: "", services: []}])}
                >
                    + Add category
                </button>
            </div>
            <div className={styles.actions}>
                <button
                    type="button"
                    className={shared.btnPrimary}
                    onClick={() =>
                        run(async () => {
                            await saveServiceCategories(
                                country.code,
                                cats.map((c) => ({
                                    ...c,
                                    services: c.services.map((s) => ({...s, category: c.name, categorySlug: c.slug})),
                                }))
                            );
                            setCustom(true);
                        })
                    }
                >
                    Save catalog
                </button>
                <Msg err={err} ok={ok} />
            </div>
        </div>
    );
}
