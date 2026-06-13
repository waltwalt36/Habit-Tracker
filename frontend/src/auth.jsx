import { createContext, useContext, useState } from "react";
import api from "./api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [username, setUsername] = useState(
    () => localStorage.getItem("username") || null
  );

  const persist = (token, name) => {
    localStorage.setItem("token", token);
    localStorage.setItem("username", name);
    setUsername(name);
  };

  const login = async (u, p) => {
    const { data } = await api.post("/auth/login/", { username: u, password: p });
    persist(data.token, data.username);
  };

  const register = async (u, email, p) => {
    const { data } = await api.post("/auth/register/", {
      username: u,
      email,
      password: p,
    });
    persist(data.token, data.username);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    setUsername(null);
  };

  return (
    <AuthContext.Provider value={{ username, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
