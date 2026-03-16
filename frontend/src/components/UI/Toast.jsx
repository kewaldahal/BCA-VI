import { toast as rht } from 'react-hot-toast';

export const Toast = {
    success: (message) => rht.success(message),
    error: (message) => rht.error(message),
    loading: (message) => rht.loading(message),
    dismiss: (id) => rht.dismiss(id)
};

export default Toast;
