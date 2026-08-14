/**
 * Endereço da API, sem barra no fim.
 *
 * As rotas já começam com `/api/...`, então uma barra final produziria
 * `https://host//api/events` — e o Express devolve 404 para o caminho com
 * barra dupla. Como o valor vem de painel de hospedagem, colado à mão, a
 * barra sobra com frequência e derrubaria a aplicação inteira. Normalizar
 * aqui é mais barato que descobrir isso em produção.
 */
const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/+$/, '');

export interface ApiError {
  msg: string;
  status: number;
}

/**
 * Resolve o endereço de uma imagem vinda da API.
 *
 * O back-end grava o upload como caminho relativo (`/uploads/arquivo.png`) em
 * vez de URL absoluta, porque um host gravado no banco quebra assim que a API
 * muda de domínio. Só que um caminho relativo no `src` de uma imagem resolve
 * contra a origem do **front-end** (5173), não a da API (3001) — e a imagem
 * chega quebrada. Aqui o caminho volta a apontar para a API.
 *
 * URLs absolutas (as do catálogo importado, por exemplo) passam intactas.
 */
export function resolveAssetUrl(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  if (/^(https?:|data:|blob:)/.test(url)) return url;

  return `${BASE_URL}${url.startsWith('/') ? url : `/${url}`}`;
}

const getToken = () => localStorage.getItem('viapass_access_token');
const getRefreshToken = () => localStorage.getItem('viapass_refresh_token');

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let msg = 'An unexpected error occurred';
    try {
      const errorData = await response.json();
      if (errorData && typeof errorData.msg === 'string') {
        msg = errorData.msg;
      } else if (errorData && typeof errorData.message === 'string') {
        msg = errorData.message;
      }
    } catch (e) {
      // Not JSON
    }
    const error: ApiError = { msg, status: response.status };
    throw error;
  }
  
  if (response.status === 204) {
    return {} as T;
  }
  
  return response.json();
}

async function request<T>(
  method: string,
  url: string,
  body?: any,
  params?: Record<string, string | number | boolean>,
  isRetry = false
): Promise<T> {
  let fullUrl = `${BASE_URL}${url}`;
  
  if (params) {
    const searchParams = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value));
      }
    }
    const queryString = searchParams.toString();
    if (queryString) {
      fullUrl += `?${queryString}`;
    }
  }

  const headers: Record<string, string> = {};

  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const options: RequestInit = {
    method,
    headers,
  };

  if (body) {
    if (body instanceof FormData) {
      options.body = body;
      // Não definir 'Content-Type' para FormData, o fetch define automaticamente com o boundary correto.
    } else {
      headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(body);
    }
  }

  try {
    const response = await fetch(fullUrl, options);
    
    if (response.status === 401 && !isRetry) {
      const refreshToken = getRefreshToken();
      if (refreshToken) {
        try {
          const refreshRes = await fetch(`${BASE_URL}/api/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken }),
          });
          
          if (refreshRes.ok) {
            const data = await refreshRes.json();
            localStorage.setItem('viapass_access_token', data.accessToken);
            localStorage.setItem('viapass_refresh_token', data.refreshToken);
            
            // Retry original request
            return await request<T>(method, url, body, params, true);
          }
        } catch (e) {
          // Ignore refresh errors here and just let the original 401 throw
        }
      }
    }
    
    return await handleResponse<T>(response);
  } catch (error) {
    throw error;
  }
}

export const httpClient = {
  get: <T>(url: string, params?: Record<string, string | number | boolean>) => request<T>('GET', url, undefined, params),
  post: <T>(url: string, body?: any) => request<T>('POST', url, body),
  put: <T>(url: string, body?: any) => request<T>('PUT', url, body),
  del: <T>(url: string) => request<T>('DELETE', url),
};
