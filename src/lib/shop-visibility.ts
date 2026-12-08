const hiddenInternalPaths = new Set([
  "/juridisch-memorandum-webshop"
]);

export function isHiddenShopPath(pathname: string) {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return hiddenInternalPaths.has(normalized);
}
