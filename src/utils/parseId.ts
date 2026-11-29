const parseId = (value: unknown): number | null => {
  if (typeof value !== "string" || !/^\d+$/.test(value)) return null;

  const id = Number(value);

  if (id < 1 || id > 2147483647) return null;

  return id;
};

export default parseId;