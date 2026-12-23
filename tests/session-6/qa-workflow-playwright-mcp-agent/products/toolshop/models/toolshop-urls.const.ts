// Paths relative to GlobalVars.BASE_URL (the `baseURL` of the toolshop projects).
export const ToolshopUrls = {
  home: '/',
  checkout: '/checkout',
  login: '/auth/login',
  invoices: '/account/invoices',
  product: (productId: string) => `/product/${encodeURIComponent(productId)}`,
} as const;

/** API paths, relative to baseURL (the app proxies the API under /api). */
export const ToolshopApi = {
  products: (page: number) => `/api/products?page=${page}`,
  usersLogin: '/api/users/login',
  postcodeLookup: '/postcode-lookup',
  paymentCheck: '/payment/check',
} as const;

export const UrlPatterns = {
  home: /\/$/,
  account: /\/account/,
} as const;
