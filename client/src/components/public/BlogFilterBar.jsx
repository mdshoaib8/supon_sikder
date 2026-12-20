"use client";

export default function BlogFilterBar({
    search,
    onSearchChange,
    category,
    onCategoryChange,
    activeTab,
    onTabChange,
    onSearchSubmit,
    onReset,
}) {
    return (
        <div>
            <form onSubmit={onSearchSubmit}>
                <input
                    type="text"
                    placeholder="Search blogs..."
                    value={search}
                    onChange={(e) => onSearchChange(e.target.value)}
                />
                <input
                    type="text"
                    placeholder="Category (or all)"
                    value={category}
                    onChange={(e) => onCategoryChange(e.target.value)}
                />
                <button type="submit">Apply / Search</button>
                <button type="button" onClick={onReset}>
                    Reset
                </button>
            </form>

            <div>
                <button
                    type="button"
                    onClick={() => onTabChange("all")}
                    disabled={activeTab === "all"}
                >
                    All Blogs
                </button>
                <button
                    type="button"
                    onClick={() => onTabChange("featured")}
                    disabled={activeTab === "featured"}
                >
                    Featured
                </button>
                <button
                    type="button"
                    onClick={() => onTabChange("latest")}
                    disabled={activeTab === "latest"}
                >
                    Latest
                </button>
            </div>
        </div>
    );
}