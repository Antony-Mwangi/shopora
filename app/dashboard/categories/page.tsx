"use client";

import { FormEvent, useEffect, useState } from "react";
import { Edit3, Plus, Search, Trash2 } from "lucide-react";

type Category = {
  _id: string;
  name: string;
  description?: string;
  isActive: boolean;
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editing, setEditing] = useState<Category | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load(query = "") {
    setLoading(true);
    const response = await fetch(`/api/categories${query}`);
    const data = (await response.json()) as { categories?: Category[]; message?: string };
    if (!response.ok) setError(data.message ?? "Unable to load categories");
    else setCategories(data.categories ?? []);
    setLoading(false);
  }

  useEffect(() => {
    void fetch("/api/categories")
      .then((response) => response.json())
      .then((data: { categories?: Category[]; message?: string }) => {
        if (data.categories) setCategories(data.categories);
        else setError(data.message ?? "Unable to load categories");
        setLoading(false);
      });
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const response = await fetch(
      editing ? `/api/categories/${editing._id}` : "/api/categories",
      {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description }),
      },
    );
    const data = (await response.json()) as { message?: string };
    if (!response.ok) {
      setError(data.message ?? "Unable to save category");
      return;
    }
    setName("");
    setDescription("");
    setEditing(null);
    await load(search ? `?search=${encodeURIComponent(search)}` : "");
  }

  async function remove(category: Category) {
    if (!window.confirm(`Delete "${category.name}"?`)) return;
    const response = await fetch(`/api/categories/${category._id}`, {
      method: "DELETE",
    });
    const data = (await response.json()) as { message?: string };
    if (!response.ok) setError(data.message ?? "Unable to delete category");
    else await load(search ? `?search=${encodeURIComponent(search)}` : "");
  }

  function edit(category: Category) {
    setEditing(category);
    setName(category.name);
    setDescription(category.description ?? "");
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#102A43]">Categories</h1>
          <p className="mt-2 text-sm text-slate-500">
            Create categories that match the products your shop sells.
          </p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter")
                void load(`?search=${encodeURIComponent(search)}`);
            }}
            className="h-11 w-full rounded-lg border border-slate-300 pl-10 pr-4 sm:w-72"
            placeholder="Search categories"
          />
        </div>
      </div>

      {error && (
        <div role="alert" className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[360px_1fr]">
        <form onSubmit={save} className="h-fit rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-[#102A43]">
            {editing ? "Edit category" : "Add category"}
          </h2>
          <label className="mt-5 block text-sm font-medium text-[#1E293B]">
            Name
            <input
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-2 h-11 w-full rounded-lg border border-slate-300 px-3"
            />
          </label>
          <label className="mt-4 block text-sm font-medium text-[#1E293B]">
            Description
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="mt-2 min-h-24 w-full rounded-lg border border-slate-300 p-3"
            />
          </label>
          <button className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#16A34A] text-sm font-semibold text-white">
            <Plus className="h-4 w-4" />
            {editing ? "Save changes" : "Create category"}
          </button>
          {editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setName("");
                setDescription("");
              }}
              className="mt-2 h-11 w-full rounded-lg border border-slate-300 text-sm"
            >
              Cancel
            </button>
          )}
        </form>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          {loading ? (
            <p className="p-6 text-sm text-slate-500">Loading categories...</p>
          ) : categories.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">
              No categories yet. Create your first category.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {categories.map((category) => (
                <div key={category._id} className="flex items-center gap-4 p-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-[#102A43]">{category.name}</p>
                    <p className="mt-1 truncate text-sm text-slate-500">
                      {category.description || "No description"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => edit(category)}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                    aria-label={`Edit ${category.name}`}
                  >
                    <Edit3 className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void remove(category)}
                    className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                    aria-label={`Delete ${category.name}`}
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
