import {useContext, createContext} from 'react'
import {useNavigate} from 'react-router-dom'

const NavigationContext = createContext(null);

export const NavigationProvider =({children}) =>{
    const navigate = useNavigate();
    const register = () => navigate('/register');

    return(  
     <NavigationContext.Provider value = {{register}}>
        {children}
     </NavigationContext.Provider>
    );

}

export function useNavigation() { 
    const context = useContext(NavigationContext);
    if (!context) {
        throw new Error("useNavigation must be used within a NavigationProvider");
    }
    return context;
}