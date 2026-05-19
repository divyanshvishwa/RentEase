export const parsePagination = (q: Record<string, unknown>) => {
  const page = Math.max(1, Number.parseInt(String(q.page ?? "1"), 10) || 1);
  const pageSize = Math.min(
    100,
    Math.max(1, Number.parseInt(String(q.pageSize ?? "20"), 10) || 20)
  );
  return { page, pageSize, skip: (page - 1) * pageSize, take: pageSize };
};

export const buildMeta = (total: number, page: number, pageSize: number) => ({
  page,
  pageSize,
  total,
  totalPages: Math.ceil(total / pageSize) || 1,
});
