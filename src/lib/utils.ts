export function cn(...classes: Array<unknown>) {
  return classes
    .flatMap((value) => {
      if (typeof value === "string" || typeof value === "number") {
        return [String(value)];
      }

      if (Array.isArray(value)) {
        return value.filter(Boolean).map((item) => String(item));
      }

      if (value && typeof value === "object") {
        return Object.entries(value as Record<string, unknown>)
          .filter(([, active]) => Boolean(active))
          .map(([key]) => key);
      }

      return [];
    })
    .filter(Boolean)
    .join(" ");
}
