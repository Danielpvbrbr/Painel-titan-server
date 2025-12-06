import { createContext, useEffect, useState } from "react";
import axios from "axios";

export const AuthContext = createContext({});

// src/config.js
export const URL = (() => {
    if (process.env.NODE_ENV === "development") {
        // Desenvolvimento: Node está rodando separado, porta 8001
        return "http://localhost:8001";
    } else {
        // Produção: front e API estão no mesmo servidor
        return `${window.location.origin}`;
    }
})();

export default function AuthProvider({ children }) {
    const [rtAtivo, setRtAtivo] = useState("Home")
    const [auth, setAuth] = useState(null);

    useEffect(() => {
        const run = async () => {
            try {
                const token = localStorage.getItem("token");

                if (token) {
                    const data = JSON.parse(token)

                    setAuth(data)

                    if (new Date(data.EXP) <= new Date()) {
                        logout()
                    }
                }
            } catch (err) {
                console.error('Erro ao decodificar token:', err);
                logout();
            }
        }
        run()
    }, [])

    const getUsers = async (data) => {
        try {
            const res = await axios.post(`${URL}/api/get-users`, data);
            console.log(res.data)
           
            return res?.data;
        } catch (err) {
            console.log(err)
            return null
        }
    }

    const login = async (data) => {
        try {
            const res = await axios.post(`${URL}/login`, data);
            console.log(res.data.dados)
            setAuth(res?.data?.dados);
            localStorage.setItem("token", JSON.stringify(res?.data?.dados))
            return res?.data?.dados;
        } catch (err) {
            console.log(err)
            return null
        }
    }

    const logout = () => {
        localStorage.clear();
        setAuth(null)
        window.location.replace("/");
    };

    return (
        <AuthContext.Provider value={{
            auth,
            login,
            logout,
            rtAtivo,
            setRtAtivo,
            getUsers
        }}>
            {children}
        </AuthContext.Provider>
    );
};
