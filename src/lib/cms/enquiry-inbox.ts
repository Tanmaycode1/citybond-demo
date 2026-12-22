type Enquiry = Record<string, unknown>;

/** Filter the whole inbox before counting and paging, so older matching leads remain discoverable. */
export function paginateEnquiries(items: Enquiry[], requestedPage: number, type = "all") {
  const filtered = items.filter(item => type === "all" || item.type === type)
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)) || String(b.id).localeCompare(String(a.id)));
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / 50));
  const page = Math.max(1, Math.min(totalPages, Number.isFinite(requestedPage) ? Math.floor(requestedPage) : 1));
  return { enquiries: filtered.slice((page - 1) * 50, page * 50), page, total, totalPages };
}
