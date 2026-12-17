

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'


async function request(path, options = {}){
    const response = await fetch(`${API_URL}${path}`,{
        ...options,
        credentials: 'include',
        headers:{
            ...(options.body ? {'Content-Type': 'application/json'} : {}),
            ...options.headers,
        },
    })

    const text = await response.text()
    let data = null

    if( text){
        try{
            data = JSON.parse(text)
        }catch {
            data = text
        }
    }

    if (!response.ok){
        const message =
        typeof data === 'object' && data !== null && data.detail ? data.detail : `Request failed : ${response.status}`

       throw new Error(message) 
    }
    return data
}

export const api = {
    get(path){
        return request(path)
    },
    post(path, body){
        return request(path,{
            method: 'POST',
            body: JSON.stringify(body),
        })
    },
    put(path, body){
        return request(path,{
            method: 'PUT',
            body: JSON.stringify(body),
        })
    },
    patch(path, body){
        return request(path, {
            method: 'PATCH',
            body: JSON.stringify(body),
        })
    },

    delete(path){
        return request(path,{
            method: 'DELETE'
        })
    },
}



