
import {
  createContext,
  useCallback,
  useMemo,
  useState,
} from "react";
import { useDispatch } from "react-redux";
import { loggedOut } from "../app/actions";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const dispatch = useDispatch();
  const [user, setUser] = useState(null);

  const login = useCallback((name, email) => {
    setUser({ name, email });
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    dispatch(loggedOut());
  }, [dispatch]);

  const value = useMemo(
    () => ({ user, login, logout }),
    [user, login, logout]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthContext;
