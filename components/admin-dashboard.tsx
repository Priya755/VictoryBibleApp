"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";

type Role = "ADMIN" | "PRODUCT_USER" | "PRODUCT_NAME_EDITOR";
type AdminUser = { sub: string; email: string; role: Role };
type ProductImageProvider = "CLOUDINARY" | "GOOGLE_DRIVE" | "DROPBOX";
type ProductImageDraft = { provider: ProductImageProvider; url: string };
const productImageProviders: { value: ProductImageProvider; label: string }[] = [
  { value: "CLOUDINARY", label: "Cloudinary" },
  { value: "GOOGLE_DRIVE", label: "Google Drive" },
  { value: "DROPBOX", label: "Dropbox" },
];
type Product = {
  id: string;
  slug: string;
  name: string;
  categoryId: string;
  subcategoryId: string | null;
  price: number;
  isbn: string | null;
  author: string | null;
  description: string;
  stockLabel: boolean;
  images: ProductImageDraft[];
  cover: string;
  coverAccent: string;
  subtitle: string;
  featured: boolean;
  isActive: boolean;
  category: { name: string };
  subcategory: { name: string } | null;
};
type Subcategory = { id: string; slug: string; name: string };
type Category = { id: string; slug: string; name: string; icon: string; subcategories: Subcategory[] };
type Banner = {
  id: string;
  eyebrow: string;
  title: string;
  buttonLabel: string;
  targetUrl: string;
  imageUrl: string | null;
  theme: string;
  sortOrder: number;
  isActive: boolean;
};
type FlashMessage = {
  id: string;
  message: string;
  type: string;
  isActive: boolean;
  sortOrder: number;
  startDate: string | null;
  endDate: string | null;
};
type ManagedUser = { id: string; email: string; role: Role; isActive: boolean };
type ProductFormState = {
  name: string;
  categoryId: string;
  subcategoryId: string;
  price: string;
  isbn: string;
  author: string;
  description: string;
  stockLabel: boolean;
  images: ProductImageDraft[];
  cover: string;
  coverAccent: string;
  featured: boolean;
  isActive: boolean;
};

class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!baseUrl) throw new Error("NEXT_PUBLIC_API_URL is not configured");

  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof FormData)) headers.set("Content-Type", "application/json");
  const response = await fetch(`${baseUrl.replace(/\/$/, "")}${path}`, {
    ...init,
    headers,
    credentials: "include",
  });
  const payload = response.headers.get("content-type")?.includes("application/json")
    ? await response.json() as { message?: string | string[] } & T
    : null;

  if (!response.ok) {
    const message = payload?.message;
    throw new ApiError(
      Array.isArray(message) ? message.join(", ") : message ?? `Request failed (${response.status})`,
      response.status,
    );
  }
  return payload as T;
}

const emptyProduct: ProductFormState = {
  name: "",
  categoryId: "",
  subcategoryId: "",
  price: "",
  isbn: "",
  author: "",
  description: "",
  stockLabel: false,
  images: [],
  cover: "#183751",
  coverAccent: "#db9d4b",
  featured: false,
  isActive: true,
};

export function AdminDashboard() {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [booting, setBooting] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [tickerMessage, setTickerMessage] = useState("");
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [tab, setTab] = useState<"products" | "categories" | "banners" | "flash-messages" | "users">("products");
  const [flashMessages, setFlashMessages] = useState<FlashMessage[]>([]);
  const [editingProductId, setEditingProductId] = useState("");
  const [restoringProductId, setRestoringProductId] = useState("");
  const [productForm, setProductForm] = useState<ProductFormState>(emptyProduct);
  const [categoryDrafts, setCategoryDrafts] = useState<Record<string, { name: string; slug: string; icon: string }>>({});
  const [subcategoryDrafts, setSubcategoryDrafts] = useState<Record<string, string>>({});
  const [bannerImageDrafts, setBannerImageDrafts] = useState<Record<string, string>>({});

  const loadData = useCallback(async (role: Role) => {
    setLoading(true);
    setError("");
    try {
      const isAdmin = role === "ADMIN";
      const isProductUser = role === "ADMIN" || role === "PRODUCT_USER";
      
      const [nextProducts, nextCategories, nextBanners, nextFlashMessages, nextUsers, settings] = await Promise.all([
        apiRequest<Product[]>("/admin/products"),
        isAdmin ? apiRequest<Category[]>("/admin/categories") : Promise.resolve([]),
        isProductUser ? apiRequest<Banner[]>("/admin/banners") : Promise.resolve([]),
        isProductUser ? apiRequest<FlashMessage[]>("/admin/flash-messages") : Promise.resolve([]),
        isAdmin ? apiRequest<ManagedUser[]>("/admin/users") : Promise.resolve([]),
        isAdmin ? apiRequest<{ tickerMessage: string }>("/admin/settings") : Promise.resolve(null),
      ]);
      setProducts(nextProducts);
      setCategories(nextCategories);
      setBanners(nextBanners);
      setFlashMessages(nextFlashMessages);
      setUsers(nextUsers);
      if (settings) setTickerMessage(settings.tickerMessage);
      setCategoryDrafts(Object.fromEntries(nextCategories.map((item) => [
        item.id,
        { name: item.name, slug: item.slug, icon: item.icon },
      ])));
      setBannerImageDrafts(Object.fromEntries(nextBanners.map((item) => [item.id, item.imageUrl ?? ""])));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not load admin data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest<{ user: AdminUser }>("/auth/me")
      .then(({ user: currentUser }) => {
        if (!active) return;
        setUser(currentUser);
        void loadData(currentUser.role);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        if (!(requestError instanceof ApiError && requestError.status === 401)) {
          setError(requestError instanceof Error ? requestError.message : "Could not check the admin session");
        }
      })
      .finally(() => {
        if (active) setBooting(false);
      });
    return () => { active = false; };
  }, [loadData]);

  async function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await apiRequest<{ user: AdminUser }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setUser(result.user);
      setPassword("");
      await loadData(result.user.role);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not sign in");
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    setError("");
    try {
      await apiRequest("/auth/logout", { method: "POST" });
      setUser(null);
      setProducts([]);
      setCategories([]);
      setBanners([]);
      setTickerMessage("");
      setUsers([]);
      setTab("products");
      setNotice("");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not sign out");
    }
  }

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!productForm.categoryId || !productForm.name.trim()) {
      setError("Enter a product name and choose a category.");
      return;
    }
    const payload = {
      ...productForm,
      price: Number(productForm.price),
      subcategoryId: productForm.subcategoryId || null,
      images: productForm.images
        .map((image) => ({ provider: image.provider, url: image.url.trim() }))
        .filter((image) => image.url),
    };
    try {
      await apiRequest(editingProductId ? `/admin/products/${editingProductId}` : "/admin/products", {
        method: editingProductId ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });
      setNotice(editingProductId ? "Product updated." : "Product added.");
      setEditingProductId("");
      setProductForm({ ...emptyProduct, categoryId: categories[0]?.id ?? "" });
      await loadData("ADMIN");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not save product");
    }
  }

  async function saveProductName(product: Product, name: string) {
    try {
      await apiRequest(`/admin/products/${product.id}/name`, {
        method: "PATCH",
        body: JSON.stringify({ name }),
      });
      setNotice("Product name updated.");
      if (user) await loadData(user.role);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not update product name");
    }
  }

  async function deactivateProduct(product: Product) {
    if (!window.confirm(`Remove "${product.name}" from the storefront?`)) return;
    try {
      await apiRequest(`/admin/products/${product.id}`, { method: "DELETE" });
      setNotice("Product removed from the storefront.");
      await loadData("ADMIN");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not remove product");
    }
  }

  async function restoreProduct(product: Product) {
    setError("");
    setNotice("");
    setRestoringProductId(product.id);
    try {
      await apiRequest(`/admin/products/${product.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: true }),
      });
      if (editingProductId === product.id) {
        setProductForm((current) => ({ ...current, isActive: true }));
      }
      setNotice("Product is now visible in the storefront.");
      await loadData("ADMIN");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not unhide product");
    } finally {
      setRestoringProductId("");
    }
  }

  async function createCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    try {
      await apiRequest("/admin/categories", {
        method: "POST",
        body: JSON.stringify({
          name: values.get("name"),
          slug: String(values.get("slug") ?? "").trim() || undefined,
          icon: values.get("icon"),
        }),
      });
      form.reset();
      setNotice("Category added.");
      await loadData("ADMIN");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not add category");
    }
  }

  async function saveCategory(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    try {
      await apiRequest(`/admin/categories/${id}`, {
        method: "PATCH",
        body: JSON.stringify(categoryDrafts[id]),
      });
      setNotice("Category updated.");
      await loadData("ADMIN");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not update category");
    }
  }

  async function deleteCategory(category: Category) {
    if (!window.confirm(`Delete "${category.name}"?`)) return;
    try {
      await apiRequest(`/admin/categories/${category.id}`, { method: "DELETE" });
      setNotice("Category deleted.");
      await loadData("ADMIN");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not delete category");
    }
  }

  async function createSubcategory(event: FormEvent<HTMLFormElement>, category: Category) {
    event.preventDefault();
    const name = subcategoryDrafts[category.id]?.trim();
    if (!name) return;
    try {
      await apiRequest(`/admin/categories/${category.id}/subcategories`, {
        method: "POST",
        body: JSON.stringify({ name }),
      });
      setSubcategoryDrafts((current) => ({ ...current, [category.id]: "" }));
      setNotice("Subcategory added.");
      await loadData("ADMIN");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not add subcategory");
    }
  }

  async function saveBanner(event: FormEvent<HTMLFormElement>, bannerId?: string) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const payload = {
      eyebrow: values.get("eyebrow"),
      title: values.get("title"),
      buttonLabel: values.get("buttonLabel"),
      targetUrl: values.get("targetUrl"),
      imageUrl: values.get("imageUrl") || null,
      theme: values.get("theme"),
      sortOrder: Number(values.get("sortOrder") || 0),
      isActive: values.get("isActive") === "on",
    };
    try {
      await apiRequest(bannerId ? `/admin/banners/${bannerId}` : "/admin/banners", {
        method: bannerId ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });
      setNotice(bannerId ? "Banner updated." : "Banner added.");
      await loadData("ADMIN");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not save banner");
    }
  }

  async function saveTickerMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = tickerMessage.trim();
    if (!message) {
      setError("Enter a scrolling message.");
      return;
    }
    try {
      const settings = await apiRequest<{ tickerMessage: string }>("/admin/settings", {
        method: "PATCH",
        body: JSON.stringify({ tickerMessage: message }),
      });
      setTickerMessage(settings.tickerMessage);
      setNotice("Scrolling message updated.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not update the scrolling message");
    }
  }

  async function deactivateBanner(banner: Banner) {
    if (!window.confirm("Remove this banner from the storefront?")) return;
    try {
      await apiRequest(`/admin/banners/${banner.id}`, { method: "DELETE" });
      setNotice("Banner removed from the storefront.");
      await loadData("ADMIN");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not remove banner");
    }
  }

  async function createAdminUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    try {
      await apiRequest("/admin/users", {
        method: "POST",
        body: JSON.stringify({
          email: values.get("email"),
          password: values.get("password"),
          role: values.get("role"),
        }),
      });
      form.reset();
      setNotice("Admin account created.");
      await loadData("ADMIN");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not create admin account");
    }
  }

  async function uploadImage(file: File): Promise<string> {
    const data = new FormData();
    data.append("file", file);
    const result = await apiRequest<{ imageUrl: string }>("/admin/uploads/image", {
      method: "POST",
      body: data,
    });
    return result.imageUrl;
  }

  async function saveSubcategory(event: FormEvent<HTMLFormElement>, subcategoryId: string) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    try {
      await apiRequest(`/admin/subcategories/${subcategoryId}`, {
        method: "PATCH",
        body: JSON.stringify({ name: values.get("name") }),
      });
      setNotice("Subcategory updated.");
      await loadData("ADMIN");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not update subcategory");
    }
  }

  async function deleteSubcategory(subcategory: Subcategory) {
    if (!window.confirm(`Delete "${subcategory.name}"? Products will no longer have this subcategory.`)) return;
    try {
      await apiRequest(`/admin/subcategories/${subcategory.id}`, { method: "DELETE" });
      setNotice("Subcategory deleted.");
      await loadData("ADMIN");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not delete subcategory");
    }
  }

  async function saveAdminUser(event: FormEvent<HTMLFormElement>, accountId: string) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    try {
      await apiRequest(`/admin/users/${accountId}`, {
        method: "PATCH",
        body: JSON.stringify({
          role: values.get("role"),
          isActive: values.get("isActive") === "on",
          password: values.get("password") || undefined,
        }),
      });
      setNotice("Admin account updated.");
      await loadData("ADMIN");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not update admin account");
    }
  }

  if (booting) return <main className="admin-shell"><p>Checking admin access…</p></main>;

  if (!user) {
    return (
      <main className="admin-shell">
        <section className="admin-login">
          <p className="collection-eyebrow">VICTORY BIBLE STORE</p>
          <h1>Admin sign in</h1>
          <p>Use your store admin account to manage the storefront.</p>
          {error && <p className="admin-error" role="alert">{error}</p>}
          <form onSubmit={submitLogin} className="admin-form">
            <label>Email<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
            <label>Password<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
            <button type="submit" disabled={loading}>{loading ? "Signing in…" : "Sign in"}</button>
          </form>
        </section>
      </main>
    );
  }

  const isAdmin = user.role === "ADMIN";
  const bibleCategory = categories.find((category) => category.slug === "bibles");
  const selectedCategory = categories.find((category) => category.id === productForm.categoryId);

  return (
    <main className="admin-shell">
      <header className="admin-header">
        <div><p className="collection-eyebrow">VICTORY BIBLE STORE</p><h1>Store management</h1><p>{user.email} · {isAdmin ? "Admin" : "Product name editor"}</p></div>
        <button type="button" className="admin-secondary-button" onClick={logout}>Sign out</button>
      </header>
      {error && <p className="admin-error" role="alert">{error}</p>}
      {notice && <p className="admin-notice" role="status">{notice}</p>}
      <nav className="admin-tabs" aria-label="Admin sections">
        <button className={tab === "products" ? "selected" : ""} onClick={() => setTab("products")}>Products</button>
        {isAdmin && <>
          <button className={tab === "categories" ? "selected" : ""} onClick={() => setTab("categories")}>Categories</button>
          <button className={tab === "banners" ? "selected" : ""} onClick={() => setTab("banners")}>Banners</button>
          <button className={tab === "users" ? "selected" : ""} onClick={() => setTab("users")}>Admin accounts</button>
        </>}
        <button className="admin-secondary-button" onClick={() => user && loadData(user.role)} disabled={loading}>{loading ? "Refreshing…" : "Refresh"}</button>
      </nav>

      {tab === "products" && (
        <section className="admin-panel">
          <div className="admin-section-heading"><div><h2>Products</h2><p>{isAdmin ? "Edit the product catalog, prices, images, and featured items." : "You can view products and change their names only."}</p></div></div>
          {isAdmin && (
            <form className="admin-form admin-product-form" onSubmit={saveProduct}>
              <h3>{editingProductId ? "Edit product" : "Add a product"}</h3>
              <div className="admin-form-grid">
                <label>Product name<input value={productForm.name} onChange={(event) => setProductForm({ ...productForm, name: event.target.value })} required /></label>
                <label>Price (INR)<input type="number" min="0" step="1" value={productForm.price} onChange={(event) => setProductForm({ ...productForm, price: event.target.value })} required /></label>
                <label>ISBN<input value={productForm.isbn} onChange={(event) => setProductForm({ ...productForm, isbn: event.target.value })} placeholder="10 or 13 digits (unique)" /></label>
                <label>Author<input value={productForm.author} onChange={(event) => setProductForm({ ...productForm, author: event.target.value })} /></label>
                <label>Category<select value={productForm.categoryId} onChange={(event) => setProductForm({ ...productForm, categoryId: event.target.value, subcategoryId: "" })} required><option value="">Choose category</option>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label>
                <label>Subcategory<select value={productForm.subcategoryId} onChange={(event) => setProductForm({ ...productForm, subcategoryId: event.target.value })}><option value="">None</option>{selectedCategory?.subcategories.map((subcategory) => <option key={subcategory.id} value={subcategory.id}>{subcategory.name}</option>)}</select></label>
                <label className="admin-full-width">Full description<textarea rows={4} value={productForm.description} onChange={(event) => setProductForm({ ...productForm, description: event.target.value })} /></label>
                <label>Cover color<input type="color" value={productForm.cover} onChange={(event) => setProductForm({ ...productForm, cover: event.target.value })} /></label>
                <label>Accent color<input type="color" value={productForm.coverAccent} onChange={(event) => setProductForm({ ...productForm, coverAccent: event.target.value })} /></label>
                <ProductImagesEditor className="admin-full-width" images={productForm.images} uploadImage={uploadImage} onChange={(images) => setProductForm({ ...productForm, images })} />
                <label className="admin-checkbox"><input type="checkbox" checked={productForm.stockLabel} onChange={(event) => setProductForm({ ...productForm, stockLabel: event.target.checked })} /> In stock</label>
                <label className="admin-checkbox"><input type="checkbox" checked={productForm.featured} onChange={(event) => setProductForm({ ...productForm, featured: event.target.checked })} /> Feature on the homepage</label>
                <label className="admin-checkbox"><input type="checkbox" checked={productForm.isActive} onChange={(event) => setProductForm({ ...productForm, isActive: event.target.checked })} /> Visible in the storefront</label>
              </div>
              <div className="admin-form-actions"><button type="submit">{editingProductId ? "Save product" : "Add product"}</button>{editingProductId && <button type="button" className="admin-secondary-button" onClick={() => { setEditingProductId(""); setProductForm({ ...emptyProduct, categoryId: categories[0]?.id ?? "" }); }}>Cancel</button>}</div>
            </form>
          )}
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Product name</th><th>Category</th><th>Price</th><th>Status</th>{isAdmin && <th>Actions</th>}</tr></thead>
              <tbody>{products.map((product) => <tr key={product.id}>
                <td><form className="admin-name-form" onSubmit={(event) => { event.preventDefault(); const data = new FormData(event.currentTarget); void saveProductName(product, String(data.get("name") ?? "")); }}><input name="name" aria-label={`Product name for ${product.name}`} defaultValue={product.name} required /><button type="submit">Save name</button></form></td>
                <td>{product.category.name}{product.subcategory ? ` · ${product.subcategory.name}` : ""}</td>
                <td>₹{product.price.toLocaleString("en-IN")}</td>
                <td>{product.isActive ? "Active" : "Hidden"}</td>
                {isAdmin && <td className="admin-row-actions"><button type="button" className="admin-secondary-button" onClick={() => { setEditingProductId(product.id); setProductForm({ name: product.name, categoryId: product.categoryId, subcategoryId: product.subcategoryId ?? "", price: String(product.price), isbn: product.isbn ?? "", author: product.author ?? "", description: product.description, stockLabel: product.stockLabel, images: product.images.map((image) => ({ provider: image.provider, url: image.url })), cover: product.cover, coverAccent: product.coverAccent, featured: product.featured, isActive: product.isActive }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>{product.isActive ? <button type="button" className="admin-danger-button" onClick={() => void deactivateProduct(product)}>Hide</button> : <button type="button" className="admin-secondary-button" disabled={restoringProductId === product.id} onClick={() => void restoreProduct(product)}>{restoringProductId === product.id ? "Unhiding…" : "Unhide"}</button>}</td>}
              </tr>)}</tbody>
            </table>
            {products.length === 0 && <p className="admin-empty">No products yet. Add one above.</p>}
          </div>
          {!bibleCategory && isAdmin && <p className="admin-help">Add a Bibles category to enable Bible-specific subcategories.</p>}
        </section>
      )}

      {tab === "categories" && isAdmin && (
        <section className="admin-panel">
          <div className="admin-section-heading"><div><h2>Categories and subcategories</h2><p>Organize products into storefront collections and optional subcategories.</p></div></div>
          <form className="admin-form" onSubmit={createCategory}>
            <h3>Add a category</h3>
            <div className="admin-form-grid">
              <label>Name<input name="name" required /></label>
              <label>URL slug<input name="slug" placeholder="Leave blank to create from name" /></label>
              <label>Icon<select name="icon" defaultValue="book-open">{["book-open", "devotional-book", "christian-books", "kids-book", "hands", "books", "child", "gift", "frame"].map((icon) => <option key={icon} value={icon}>{icon}</option>)}</select></label>
            </div>
            <button type="submit">Add category</button>
          </form>
          <div className="admin-category-list">{categories.map((category) => (
            <article className="admin-category-card" key={category.id}>
              <form className="admin-form" onSubmit={(event) => void saveCategory(event, category.id)}>
                <h3>{category.name}</h3>
                <div className="admin-form-grid">
                  <label>Name<input value={categoryDrafts[category.id]?.name ?? category.name} onChange={(event) => setCategoryDrafts({ ...categoryDrafts, [category.id]: { ...categoryDrafts[category.id], name: event.target.value } })} required /></label>
                  <label>URL slug<input value={categoryDrafts[category.id]?.slug ?? category.slug} onChange={(event) => setCategoryDrafts({ ...categoryDrafts, [category.id]: { ...categoryDrafts[category.id], slug: event.target.value } })} required /></label>
                  <label>Icon<select value={categoryDrafts[category.id]?.icon ?? category.icon} onChange={(event) => setCategoryDrafts({ ...categoryDrafts, [category.id]: { ...categoryDrafts[category.id], icon: event.target.value } })}>{["book-open", "devotional-book", "christian-books", "kids-book", "hands", "books", "child", "gift", "frame"].map((icon) => <option key={icon} value={icon}>{icon}</option>)}</select></label>
                </div>
                <div className="admin-form-actions"><button type="submit">Save category</button><button type="button" className="admin-danger-button" onClick={() => void deleteCategory(category)}>Delete</button></div>
              </form>
              <div className="admin-subcategory-list"><h4>Subcategories</h4>{category.subcategories.map((subcategory) => <form className="admin-subcategory-row" key={subcategory.id} onSubmit={(event) => void saveSubcategory(event, subcategory.id)}><input name="name" aria-label={`Subcategory name for ${category.name}`} defaultValue={subcategory.name} required /><button type="submit">Save</button><button type="button" className="admin-danger-button" onClick={() => void deleteSubcategory(subcategory)}>Delete</button></form>)}</div>
              <form className="admin-inline-form" onSubmit={(event) => void createSubcategory(event, category)}>
                <label className="sr-only" htmlFor={`subcategory-${category.id}`}>New subcategory for {category.name}</label>
                <input id={`subcategory-${category.id}`} value={subcategoryDrafts[category.id] ?? ""} onChange={(event) => setSubcategoryDrafts({ ...subcategoryDrafts, [category.id]: event.target.value })} placeholder="New subcategory name" required />
                <button type="submit">Add subcategory</button>
              </form>
            </article>
          ))}</div>
        </section>
      )}

      {tab === "banners" && isAdmin && (
        <section className="admin-panel">
          <div className="admin-section-heading"><div><h2>Home banners</h2><p>Update the rotating hero slides, text, links, and images.</p></div></div>
          <form className="admin-form admin-ticker-form" onSubmit={(event) => void saveTickerMessage(event)}>
            <h3>Top scrolling message</h3>
            <p className="admin-help">Only one message is active at a time. Saving replaces the current message in the storefront ticker.</p>
            <div className="admin-form-grid">
              <label className="admin-full-width">Message (up to 200 characters)<input maxLength={200} value={tickerMessage} onChange={(event) => setTickerMessage(event.target.value)} required /></label>
            </div>
            <button type="submit">Save scrolling message</button>
          </form>
          <form className="admin-form admin-banner-form" onSubmit={(event) => void saveBanner(event)}>
            <h3>Add a banner</h3>
            <BannerFields uploadImage={uploadImage} onError={setError} imageValue="" />
            <button type="submit">Add banner</button>
          </form>
          <div className="admin-banner-list">{banners.map((banner) => (
            <form className="admin-form admin-banner-form" key={banner.id} onSubmit={(event) => void saveBanner(event, banner.id)}>
              <h3>{banner.title.replace("\n", " ")}</h3>
              <BannerFields banner={banner} uploadImage={uploadImage} onError={setError} imageValue={bannerImageDrafts[banner.id] ?? banner.imageUrl ?? ""} onImageChange={(imageUrl) => setBannerImageDrafts({ ...bannerImageDrafts, [banner.id]: imageUrl })} />
              <div className="admin-form-actions"><button type="submit">Save banner</button>{banner.isActive && <button type="button" className="admin-danger-button" onClick={() => void deactivateBanner(banner)}>Remove from home</button>}</div>
            </form>
          ))}</div>
        </section>
      )}

      {tab === "users" && isAdmin && (
        <section className="admin-panel">
          <div className="admin-section-heading"><div><h2>Admin accounts</h2><p>Give staff access appropriate to their role. Passwords must be at least 12 characters.</p></div></div>
          <form className="admin-form" onSubmit={createAdminUser}>
            <h3>Create an account</h3>
            <div className="admin-form-grid">
              <label>Email<input type="email" name="email" required /></label>
              <label>Temporary password<input type="password" name="password" minLength={12} required /></label>
              <label>Role<select name="role" defaultValue="PRODUCT_NAME_EDITOR"><option value="PRODUCT_NAME_EDITOR">Product name editor</option><option value="ADMIN">Admin</option></select></label>
            </div>
            <button type="submit">Create account</button>
          </form>
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Email</th><th>Role, status, password reset</th><th>Save</th></tr></thead><tbody>{users.map((account) => <tr key={account.id}><td>{account.email}</td><td><form className="admin-account-form" onSubmit={(event) => void saveAdminUser(event, account.id)}><select name="role" defaultValue={account.role}><option value="PRODUCT_NAME_EDITOR">Product name editor</option><option value="ADMIN">Admin</option></select><label><input type="checkbox" name="isActive" defaultChecked={account.isActive} /> Active</label><input type="password" name="password" minLength={12} placeholder="New password (optional)" aria-label={`New password for ${account.email}`} /><button type="submit">Save</button></form></td><td /></tr>)}</tbody></table></div>
        </section>
      )}
      {loading && <p className="admin-loading">Loading current store data…</p>}
    </main>
  );
}

function ImageUrlField({
  label,
  value,
  uploadImage,
  onChange,
  onError,
  name,
}: {
  label: string;
  value: string;
  uploadImage: (file: File) => Promise<string>;
  onChange: (value: string) => void;
  onError: (message: string) => void;
  name?: string;
}) {
  const [uploading, setUploading] = useState(false);
  async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      onChange(await uploadImage(file));
    } catch (requestError) {
      onError(requestError instanceof Error ? requestError.message : "Could not upload image");
    } finally {
      setUploading(false);
      input.value = "";
    }
  }
  return (
    <div className="admin-image-field">
      <label>{label}<input type="url" name={name} value={value} onChange={(event) => onChange(event.target.value)} placeholder="https://…" /></label>
      <label className="admin-upload-label">{uploading ? "Uploading…" : "Upload image"}<input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={handleUpload} /></label>
    </div>
  );
}

function ProductImagesEditor({
  images,
  uploadImage,
  onChange,
  className,
}: {
  images: ProductImageDraft[];
  uploadImage: (file: File) => Promise<string>;
  onChange: (images: ProductImageDraft[]) => void;
  className?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  function updateImage(index: number, patch: Partial<ProductImageDraft>) {
    onChange(images.map((image, current) => (current === index ? { ...image, ...patch } : image)));
  }

  async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setUploadError("");
    setUploading(true);
    try {
      const url = await uploadImage(file);
      onChange([...images, { provider: "CLOUDINARY", url }]);
    } catch (requestError) {
      setUploadError(requestError instanceof Error ? requestError.message : "Could not upload image");
    } finally {
      setUploading(false);
      input.value = "";
    }
  }

  return (
    <fieldset className={`admin-image-list ${className ?? ""}`}>
      <legend>Product images</legend>
      <p className="admin-help">The first image is shown on the storefront. Upload a JPEG, PNG, or WebP image up to 5 MB to Cloudinary. For Google Drive, paste an image sharing link and allow access to anyone with the link; Dropbox links must be direct image links.</p>
      {images.map((image, index) => (
        <div className="admin-image-row" key={index}>
          <select aria-label={`Image ${index + 1} provider`} value={image.provider} onChange={(event) => updateImage(index, { provider: event.target.value as ProductImageProvider })}>
            {productImageProviders.map((provider) => <option key={provider.value} value={provider.value}>{provider.label}</option>)}
          </select>
          <input type="url" aria-label={`Image ${index + 1} URL`} value={image.url} placeholder="https://…" onChange={(event) => updateImage(index, { url: event.target.value })} />
          <button type="button" className="admin-danger-button" onClick={() => onChange(images.filter((_, current) => current !== index))}>Remove</button>
        </div>
      ))}
      <div className="admin-form-actions">
        <button type="button" className="admin-secondary-button" onClick={() => onChange([...images, { provider: "GOOGLE_DRIVE", url: "" }])}>Add link</button>
        <label className="admin-upload-label">{uploading ? "Uploading…" : "Upload to Cloudinary"}<input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={handleUpload} /></label>
      </div>
      {uploadError && <p className="admin-error" role="alert">{uploadError}</p>}
    </fieldset>
  );
}

function BannerFields({
  banner,
  imageValue,
  uploadImage,
  onError,
  onImageChange,
}: {
  banner?: Banner;
  imageValue: string;
  uploadImage: (file: File) => Promise<string>;
  onError: (message: string) => void;
  onImageChange?: (value: string) => void;
}) {
  const [newImageUrl, setNewImageUrl] = useState("");
  return (
    <div className="admin-form-grid">
      <label>Eyebrow<input name="eyebrow" defaultValue={banner?.eyebrow} required /></label>
      <label>Banner title<textarea name="title" defaultValue={banner?.title} placeholder="Use a new line to split the title" rows={2} required /></label>
      <label>Button label<input name="buttonLabel" defaultValue={banner?.buttonLabel} required /></label>
      <label>Button destination (store path)<input name="targetUrl" defaultValue={banner?.targetUrl ?? "/shop"} required /></label>
      <label>Theme<select name="theme" defaultValue={banner?.theme ?? "hero-one"}><option value="hero-one">Hero one</option><option value="hero-two">Hero two</option><option value="hero-three">Hero three</option></select></label>
      <label>Slide order<input type="number" name="sortOrder" min="0" defaultValue={banner?.sortOrder ?? 0} /></label>
      <label className="admin-checkbox"><input type="checkbox" name="isActive" defaultChecked={banner?.isActive ?? true} /> Active on the storefront</label>
      <ImageUrlField
        label="Banner image"
        name="imageUrl"
        value={onImageChange ? imageValue : newImageUrl}
        uploadImage={uploadImage}
        onChange={onImageChange ?? setNewImageUrl}
        onError={onError}
      />
    </div>
  );
}
