"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {apiRequest} from "../../../lib/api";
import toast from "react-hot-toast";
import {
    DndContext,
    closestCenter,
} from "@dnd-kit/core";
import {
    SortableContext,
    useSortable,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";




function SortableItem({ item, children }) {
    const { attributes, listeners, setNodeRef, transform, transition } =
        useSortable({ id: item.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <div ref={setNodeRef} style={style} {...attributes}>
            {/* Drag Handle */}
            <div
                {...listeners}
                className="cursor-grab bg-gray-100 text-center text-gray-500 text-sm py-1"
            >
                ☰ Drag
            </div>

            {children}
        </div>
    );
}



export default function MenuPage() {
    const [imageFile, setImageFile] = useState(null);
    const [editImageFile, setEditImageFile] = useState(null);
    const router = useRouter();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeCategory, setActiveCategory] = useState("All");


    // add form
    const [category, setCategory] = useState("");
    const [name, setName] = useState("");
    const [price, setPrice] = useState("");
    const [editItem, setEditItem] = useState(null);
    const [search, setSearch] = useState("");
    const [previewImage, setPreviewImage] = useState(null);
    const [preview, setPreview] = useState(null);

    async function toggleStatus(item) {
        const token = localStorage.getItem("token");
        const newStatus = item.status === "active" ? "hidden" : "active";

        try {
            await apiRequest(
                `/menu/${item.id}/status`,
                "PUT",
                { status: newStatus },
                token
            );

            toast.success(
                newStatus === "active" ? "Item activated" : "Item hidden"
            );

            loadMenu();
        } catch (err) {
            toast.error("Failed to update status");
        }
    }


    // edit modal
    async function handleDragEnd(event) {
        const { active, over } = event;
        if (!over || active.id === over.id) return;
        if (activeCategory !== "All" || search.trim() !== "") {
            toast.error("Clear filters before reordering");
            return;
        }
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);

        const newItems = [...items];
        const [moved] = newItems.splice(oldIndex, 1);
        newItems.splice(newIndex, 0, moved);

        const updated = newItems.map((item, index) => ({
            ...item,
            sort_order: index + 1,
        }));

        setItems(updated);

        const token = localStorage.getItem("token");
        try {
            await apiRequest("/menu/reorder", "POST", { items: updated }, token);
            toast.success("Order updated");
        } catch (err) {
            toast.error("Failed to save order");
        }
    }



    async function loadMenu() {
        const token = localStorage.getItem("token");
        if (!token) {
            router.push("/login");
            return;
        }

        try {
            const data = await apiRequest("/menu", "GET", null, token);
            setItems(data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            router.push("/login");
        }
    }

    useEffect(() => {
        loadMenu();
    }, []);


    async function addItem(e) {
        e.preventDefault();
        const token = localStorage.getItem("token");

        try {
            let image_url = null;

            if (imageFile) {
                const formData = new FormData();
                formData.append("image", imageFile);

                const res = await fetch("https://qr-menu-production-a357.up.railway.app/api/menu/upload", {
                    method: "POST",
                    headers: {
                        Authorization: "Bearer " + token,
                    },
                    body: formData,
                });

                const data = await res.json();
                image_url = data.url;
            }

            await apiRequest(
                "/menu",
                "POST",
                {
                    category,
                    name,
                    price: Number(price),
                    image_url,
                    status: "active",
                    sort_order: items.length + 1,
                },
                token
            );
            toast.success("Item added successfully!");
            setCategory("");
            setName("");
            setPrice("");
            setImageFile(null);
            setPreview(null);


            loadMenu();
        } catch (err) {
            toast.error(err.message);
        }
    }


    async function deleteItem(id) {
        if (!confirm("Delete this item?")) return;

        const token = localStorage.getItem("token");
        await apiRequest(`/menu/${id}`, "DELETE", null, token);
        toast.success("Item deleted!");
        loadMenu();
    }

    async function updateItem(e) {
        e.preventDefault();
        const token = localStorage.getItem("token");

        try {
            let image_url = editItem.image_url;

            if (imageFile) {
                const formData = new FormData();
                formData.append("image", imageFile);

                const res = await fetch("https://qr-menu-production-a357.up.railway.app/api/menu/upload", {
                    method: "POST",
                    headers: {
                        Authorization: "Bearer " + token,
                    },
                    body: formData,
                });

                const data = await res.json();
                image_url = data.url;
            }

            await apiRequest(
                `/menu/${editItem.id}`,
                "PUT",
                {
                    category,
                    name,
                    price: Number(price),
                    image_url,
                    status: editItem.status || "active",
                    sort_order: editItem.sort_order || 0,
                },
                token
            );

            toast.success("Item updated!");

            // Reset form
            setEditItem(null);
            setCategory("");
            setName("");
            setPrice("");
            setImageFile(null);
            setPreview(null);

            loadMenu();
        } catch (err) {
            toast.error(err.message);
        }
    }

    const categories = ["All", ...new Set(items.map((i) => i.category))];

    const filteredItems = items.filter((i) => {
        const matchCategory =
            activeCategory === "All" || i.category === activeCategory;

        const matchSearch = i.name
            .toLowerCase()
            .includes(search.toLowerCase());

        return matchCategory && matchSearch;
    });
    const displayItems = filteredItems;


    function startEdit(item) {
        setEditItem(item);
        setCategory(item.category);
        setName(item.name);
        setPrice(item.price);
        setPreview(item.image_url || null);
        setImageFile(null);

        // Scroll to top
        window.scrollTo({ top: 0, behavior: "smooth" });
    }


    return (
        <div>
            <h1
                className="text-2xl font-bold mb-4"
                style={{ color: "var(--brand)" }}
            >
                Menu Management
            </h1>

            {/* Add form */}
            <div className="bg-white p-6 rounded-2xl shadow mb-6">
                <h2
                    className="font-bold mb-4 text-lg"
                    style={{ color: "var(--brand)" }}
                >
                    ➕ Add New Menu Item
                </h2>

                <form onSubmit={editItem ? updateItem : addItem} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Left: Form */}
                    <div className="space-y-4">
                        <div>
                            <label className="text-sm text-gray-600">Category</label>
                            <input
                                className="border p-3 rounded-lg w-full"
                                placeholder="e.g. Coffee, Tea, Burger"
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                required
                            />
                        </div>

                        <div>
                            <label className="text-sm text-gray-600">Item Name</label>
                            <input
                                className="border p-3 rounded-lg w-full"
                                placeholder="e.g. Cappuccino"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>

                        <div>
                            <label className="text-sm text-gray-600">Price</label>
                            <input
                                className="border p-3 rounded-lg w-full"
                                placeholder="e.g. 120"
                                type="number"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                required
                            />
                        </div>

                        <div>
                            <label className="text-sm text-gray-600">Image</label>
                            <input
                                type="file"
                                accept="image/*"
                                className="border p-3 rounded-lg w-full"
                                onChange={(e) => {
                                    const file = e.target.files[0];
                                    setImageFile(file);
                                    if (file) setPreview(URL.createObjectURL(file));
                                }}
                            />
                        </div>

                        <div className="flex gap-2">
                            <button className=" hover:bg-blue-700 text-white py-3 rounded-lg w-full font-semibold" style={{ backgroundColor: "var(--brand)" }}>
                                {editItem ? "Update Item" : "Add Item"}
                            </button>

                            {editItem && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setEditItem(null);
                                        setCategory("");
                                        setName("");
                                        setPrice("");
                                        setImageFile(null);
                                        setPreview(null);
                                    }}
                                    className="border py-3 rounded-lg w-full"
                                >
                                    Cancel
                                </button>
                            )}
                        </div>

                    </div>

                    {/* Right: Preview */}
                    <div className="border rounded-xl p-4 flex flex-col items-center justify-center">
                        <div className="text-sm text-gray-500 mb-2">Preview</div>
                        {preview ? (
                            <img
                                src={preview}
                                className="h-48 w-full object-cover rounded-lg"
                            />
                        ) : (
                            <div className="h-48 w-full bg-gray-100 rounded-lg flex items-center justify-center text-gray-400">
                                No image selected
                            </div>
                        )}

                        <div className="mt-3 text-center">
                            <div className="font-bold">{name || "Item name"}</div>
                            <div className="text-gray-500">{category || "Category"}</div>
                            <div
                                className="mt-2 inline-block px-3 py-1 rounded-full text-white font-bold"
                                style={{ backgroundColor: "var(--brand)" }}
                            >
                                ৳{price || "0"}
                            </div>

                        </div>
                    </div>
                </form>
            </div>

            <div className="mb-4">
                <input
                    className="border p-3 rounded-lg w-full"
                    placeholder="Search food by name..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>
            {/* List */}
            {/* List */}
            {/* Category Tabs */}
            <div className="flex gap-2 mb-6 flex-wrap">
                {categories.map((cat) => (
                    <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`px-4 py-2 rounded-full border ${
                            activeCategory === cat
                                ? "text-white"
                                : "bg-white hover:bg-gray-100"
                        }`}
                        style={
                            activeCategory === cat
                                ? { backgroundColor: "var(--brand)" }
                                : {}
                        }
                    >
                        {cat}
                    </button>

                ))}
            </div>

            <div>
                <h2 className="font-bold mb-4 text-xl">Menu Items</h2>

                {loading ? (
                    <p>Loading...</p>
                ) : items.length === 0 ? (
                    <p>No items yet.</p>
                ) : (
                    <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                        <SortableContext
                            items={items.map((i) => i.id)}
                            strategy={verticalListSortingStrategy}
                        >
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {displayItems.map((item) => (
                            <SortableItem key={item.id} item={item}>
                                <div
                                    className={`rounded-2xl shadow transition transform hover:-translate-y-1 overflow-hidden relative ${
                                        item.status === "hidden" ? "bg-gray-200 opacity-60" : "bg-white"
                                    }`}
                                >
                                {/* Status Badge */}
                                <div
                                    className={`absolute top-2 left-2 text-xs px-2 py-1 rounded-full text-white ${
                                        item.status === "active" ? "bg-green-600" : "bg-gray-500"
                                    }`}
                                >
                                    {item.status || "active"}
                                </div>

                                {/* Price Badge */}
                                <div className="absolute top-2 right-2  text-white text-sm font-bold px-3 py-1 rounded-full"  style={{ backgroundColor: "var(--brand)" }}>
                                    ৳{item.price}
                                </div>

                                {/* Image */}
                                <div className="h-44 bg-gray-100">
                                    {item.image_url ? (
                                        <img
                                            src={item.image_url}
                                            className="h-full w-full object-cover cursor-pointer"
                                            onClick={() => setPreviewImage(item.image_url)}
                                        />
                                    ) : (
                                        <div className="h-full flex items-center justify-center text-gray-400">
                                            No Image
                                        </div>
                                    )}
                                </div>

                                {/* Content */}
                                <div className="p-4">
                                    <div className="text-sm text-gray-500">{item.category}</div>
                                    <div className="font-bold text-lg">{item.name}</div>

                                    <div className="flex gap-2 mt-4">
                                        <button
                                            className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white py-2 rounded-lg"
                                            onClick={(e) => {
                                                startEdit(item);
                                            }}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg"
                                            onClick={(e) => {
                                                deleteItem(item.id);
                                            }}
                                        >
                                            Delete
                                        </button>


                                        <button
                                            className={`flex-1 py-2 rounded-lg text-white ${
                                                item.status === "active"
                                                    ? "bg-gray-600 hover:bg-gray-700"
                                                    : "bg-green-600 hover:bg-green-700"
                                            }`}
                                            onClick={(e) => {
                                                toggleStatus(item);
                                            }}
                                        >

                                        {item.status === "active" ? "Hide" : "Show"}
                                        </button>
                                    </div>

                                </div>
                            </div>
                            </SortableItem>

                        ))}
                    </div>
                        </SortableContext>
                    </DndContext>
                )}
            </div>

        </div>
    );
}
