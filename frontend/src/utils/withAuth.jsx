import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
const withAuth = (WrappedComponent) => {
    const AuthenticatedComponent = (props) => {
        const router = useNavigate();

        const isAuthenticated = () => {
            if(localStorage.getItem('token')){
                return true;
            }
            return false;
        }

         useEffect(() => {
            if (!isAuthenticated()) {
                router('/auth');
            }
        }, []);

        return <WrappedComponent {...props} />;
    };

    return AuthenticatedComponent;
}
export default withAuth;