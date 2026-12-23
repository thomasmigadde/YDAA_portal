

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
const GET_CACHE_TTL_MS = 30_000
const CACHEABLE_GET_PATHS = new Set([
    '/api/events/',
    '/api/opportunities/',
    '/api/programmes/',
    '/api/news/',
    '/api/membership-categories/',
    '/api/chapters/',
])

let csrfToken
let cacheVersion = 0
const getCache = new Map()
const pendingGets = new Map()

function clearGetCache() {
    cacheVersion += 1
    getCache.clear()
    pendingGets.clear()
}

function getErrorMessage(data, statusCode) {
    if (typeof data === 'string' && data) return data
    if (data && typeof data === 'object') {
        if (typeof data.detail === 'string') return data.detail
        const messages = Object.entries(data).flatMap(([field, errors]) => {
            const values = Array.isArray(errors) ? errors : [errors]
            return values.map((error) => {
                const message = typeof error === 'string' ? error : JSON.stringify(error)
                return field === 'non_field_errors' ? message : `${field}: ${message}`
            })
        })
        if (messages.length) return messages.join(' ')
    }
    return `Request failed (${statusCode})`
}

async function readResponse(response) {
    const text = await response.text()
    if (!text) return null

    try {
        return JSON.parse(text)
    } catch {
        return text
    }
}

async function getCsrfToken() {
    if (csrfToken) return csrfToken
    const response = await fetch(`${API_URL}/api/csrf/`, { credentials: 'include' })
    const data = await readResponse(response)
    if (!response.ok) throw new Error(getErrorMessage(data, response.status))
    csrfToken = data?.csrfToken
    if (!csrfToken) throw new Error('The server did not provide a CSRF token.')
    return csrfToken
}

async function request(path, options = {}) {
    const method = (options.method || 'GET').toUpperCase()
    const headers = { ...options.headers }

    if (options.body && !(options.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json'
    }
    if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
        headers['X-CSRFToken'] = await getCsrfToken()
    }

    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        method,
        credentials: 'include',
        headers,
    })
    const data = await readResponse(response)

    if (!response.ok) {
        if (response.status === 403) csrfToken = undefined
        throw new Error(getErrorMessage(data, response.status))
    }
    return data
}

function get(path) {
    const cacheable = CACHEABLE_GET_PATHS.has(path.split('?')[0])
    const cached = cacheable ? getCache.get(path) : undefined
    if (cached && cached.expiresAt > Date.now()) {
        return Promise.resolve(cached.data)
    }
    if (cached) getCache.delete(path)

    const pending = pendingGets.get(path)
    if (pending) return pending

    const version = cacheVersion
    const requestPromise = request(path)
        .then((data) => {
            if (cacheable && version === cacheVersion) {
                getCache.set(path, {
                    data,
                    expiresAt: Date.now() + GET_CACHE_TTL_MS,
                })
            }
            return data
        })
        .finally(() => {
            if (pendingGets.get(path) === requestPromise) {
                pendingGets.delete(path)
            }
        })

    pendingGets.set(path, requestPromise)
    return requestPromise
}

async function mutate(path, options) {
    clearGetCache()
    try {
        return await request(path, options)
    } finally {
        clearGetCache()
    }
}

export const api = {
    get,
    async post(path, body) {
        const isAuthenticationRequest = path === '/api/login/' || path === '/api/logout/'
        if (isAuthenticationRequest) clearGetCache()
        try {
            return await mutate(path, {
                method: 'POST',
                body: body instanceof FormData ? body : JSON.stringify(body),
            })
        } finally {
            if (isAuthenticationRequest) csrfToken = undefined
        }
    },
    put(path, body) {
        return mutate(path, {
            method: 'PUT',
            body: JSON.stringify(body),
        })
    },
    patch(path, body) {
        return mutate(path, {
            method: 'PATCH',
            body:body instanceof FormData ? body: JSON.stringify(body),
        })
    },

    delete(path) {
        return mutate(path, {
            method: 'DELETE',
        })
    },
}



