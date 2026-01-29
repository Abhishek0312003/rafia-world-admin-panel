import { useSelector } from "react-redux";

const useAuth = () => {
  const auth = useSelector((state) => state.auth);

  return {
    isAuthenticated: auth.isAuthenticated,
    admin: auth.admin,
    loading: auth.loading,
  };
};

export default useAuth;
