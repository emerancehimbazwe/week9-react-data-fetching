
import { useEffect, useState } from "react"
import axios from "axios"
import {
  fetchProducts,
  fetchCategories,
  fetchProductsByCategory,
  createProduct,
  deleteProduct,
} from "./api/products"

function App() {
  const getUrlValue = (name, fallback) =>
    new URLSearchParams(window.location.search).get(name) ?? fallback

  const [category, setCategory] = useState(() => getUrlValue("category", ""))
  const [page, setPage] = useState(() => Number(getUrlValue("page", "1")))
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [title, setTitle] = useState("")
  const [price, setPrice] = useState("")
  const [status, setStatus] = useState("loading")
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  const limit = 8
  const skip = (page - 1) * limit

  useEffect(() => {
    const url = new URL(window.location.href)

    if (category) url.searchParams.set("category", category)
    else url.searchParams.delete("category")

    url.searchParams.set("page", page)
    window.history.replaceState(null, "", url)
  }, [category, page])

  useEffect(() => {
    const controller = new AbortController()

    async function loadData() {
      try {
        setStatus("loading")
        setError(null)

        const [productsResult, categoriesResult] = await Promise.all([
          category
            ? fetchProductsByCategory(category, { limit, skip, signal: controller.signal })
            : fetchProducts({ limit, skip, signal: controller.signal }),
          fetchCategories({ signal: controller.signal }),
        ])

        setProducts(productsResult.products)
        setCategories(categoriesResult)
        setStatus("success")
      } catch (error) {
        if (axios.isCancel(error)) return
        setError(error.message)
        setStatus("error")
      }
    }

    loadData()
    return () => controller.abort()
  }, [category, page])

  async function handleAddProduct(event) {
    event.preventDefault()

    if (!title.trim() || price === "" || Number(price) < 0) return

    try {
      setSaving(true)
      setError(null)

      const newProduct = await createProduct({
        title: title.trim(),
        price: Number(price),
      })

      setProducts((previous) => [newProduct, ...previous])
      setTitle("")
      setPrice("")
    } catch (error) {
      setError(error.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    const previousProducts = products

    setProducts((previous) => previous.filter((product) => product.id !== id))
    setDeletingId(id)
    setError(null)

    try {
      await deleteProduct(id)
    } catch (error) {
      setProducts(previousProducts)
      setError(error.message)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="mb-6 text-3xl font-bold text-center">Week 9 Mini Shop</h1>

      <form onSubmit={handleAddProduct} className="mb-8 rounded-lg bg-white p-5 shadow">
        <h2 className="mb-4 text-xl font-semibold">Add Product</h2>

        <div className="flex flex-wrap gap-3">
          <input
            className="rounded border p-2"
            placeholder="Product name"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <input
            className="rounded border p-2"
            type="number"
            min="0"
            step="0.01"
            placeholder="Price"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />

          <button
            type="submit"
            disabled={saving}
            className="rounded bg-green-600 px-4 py-2 text-white disabled:opacity-50"
          >
            {saving ? "Adding..." : "Add Product"}
          </button>
        </div>
      </form>

      <div className="mb-6">
        <label className="mr-3 font-semibold">Category:</label>
        <select
          className="rounded border bg-white p-2"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value)
            setPage(1)
          }}
        >
          <option value="">All products</option>
          {categories.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
      </div>

      {status === "loading" && <p>Loading products...</p>}
      {status === "error" && <p className="mb-4 text-red-600">{error}</p>}
      {error && status !== "error" && <p className="mb-4 text-red-600">{error}</p>}

      {status === "success" && (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <div key={product.id} className="rounded-lg bg-white p-4 shadow">
                <img
                  src={product.thumbnail || "https://placehold.co/300x200"}
                  alt={product.title}
                  className="mb-3 h-40 w-full object-contain"
                />

                <h2 className="font-semibold">{product.title}</h2>
                <p className="mt-2 font-bold text-green-700">${product.price}</p>

                <button
                  onClick={() => handleDelete(product.id)}
                  disabled={deletingId === product.id}
                  className="mt-3 rounded bg-red-600 px-3 py-2 text-white disabled:opacity-50"
                >
                  {deletingId === product.id ? "Deleting..." : "Delete"}
                </button>
              </div>
            ))}
          </div>

          <div className="mt-8 flex items-center justify-center gap-4">
            <button
              className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </button>

            <span>Page {page}</span>

            <button
              className="rounded bg-blue-600 px-4 py-2 text-white"
              disabled={products.length < limit}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default App
