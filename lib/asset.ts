export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

export function asset(path: string) {
  const clean = path.replace(/^\/+/, '')
  return basePath ? `${basePath}/${clean}` : `/${clean}`
}
