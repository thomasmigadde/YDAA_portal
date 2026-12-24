import { useEffect,useState } from "react"
import {Navigate, useLocation } from 'react-router-dom'
import {api} from '../api/api'
export default function RequireMember({children}){
    const [status , setStatus] = useState('loading')
    const location = useLocation()

    useEffect(()=>{
        let active = true

        api.get('/api/me/')
        .then(()=>{
            if(active){setStatus('authorized')}
        })
        .catch(()=>{
            if(active){setStatus('unauthenticated')}
        })

        return ()=>{
            active =false
        }
    },[])


    if(status ==='loading'){
        return <main role ="status"> Loading member portal... </main>
    }

    if(status === 'unauthenticated'){
        return <Navigate to = '/login'
         replace
         state={{
            from : `${location.pathname}${location.search}${location.hash}`,
         }}
         />
    }
    return children
    }        